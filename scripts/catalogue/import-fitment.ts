/**
 * Loads vehicle fitment from a CSV. Template: docs/fitment-template.csv.
 * npm run catalogue:fitment -- file.csv          checks the file only
 * npm run catalogue:fitment -- file.csv --write  saves it
 * A vehicle in the file replaces the same vehicle in the database.
 */
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { adminCredentials } from "./lib/env";
import { parseCsv } from "./lib/parse-csv";

const { values: args, positionals } = parseArgs({ allowPositionals: true, options: { write: { type: "boolean", default: false } } });

const columns = { low_beam: "low_beam", high_beam: "high_beam", fog: "fog", wiper_driver: "wiper_driver_in", wiper_passenger: "wiper_passenger_in", wiper_rear: "wiper_rear_in" };
const socket = z.string().regex(/^([A-Z0-9]{2,10})?$/, "a socket looks like H7 or 9005");
const inches = z.string().regex(/^(\d{2})?$/, "a length is two digits, in inches");
const year = z.coerce.number().int().min(1950).max(2100);
const schema = z.object({
  make: z.string().min(1).max(80), model: z.string().min(1).max(120), year_from: year, year_to: year,
  low_beam: socket, high_beam: socket, fog: socket,
  wiper_driver_in: inches, wiper_passenger_in: inches, wiper_rear_in: inches,
  wiper_adapter: z.string().regex(/^(A|B1|B2|B5|C|H)?$/, "an adapter is A, B1, B2, B5, C or H"), note: z.string().max(200),
}).refine((row) => row.year_to >= row.year_from, { error: "year_to is before year_from", path: ["year_to"] });

async function main() {
  const [file] = positionals;
  if (!file) throw new Error("Name the CSV file: npm run catalogue:fitment -- file.csv");
  const table = parseCsv(readFileSync(file, "utf8"));
  const missing = Object.keys(schema.shape).filter((column) => !table.columns.includes(column));
  if (missing.length > 0) throw new Error(`Missing columns: ${missing.join(", ")}. See docs/fitment-template.csv.`);

  const problems: string[] = [];
  const seen = new Set<string>();
  const vehicles = table.rows.flatMap(({ row, cells }) => {
    const parsed = schema.safeParse(cells);
    if (!parsed.success) {
      problems.push(...parsed.error.issues.map((issue) => `Row ${row}, ${issue.path.join(".")}: ${issue.message}`));
      return [];
    }
    const { data } = parsed;
    const key = [data.make, data.model, data.year_from, data.year_to].join("|");
    if (seen.has(key)) problems.push(`Row ${row}: this vehicle and these years are in the file twice`);
    seen.add(key);
    const fitments = Object.entries(columns).flatMap(([position, column]) => {
      const value = data[column as keyof typeof data];
      if (!value) return [];
      const wiper = position.startsWith("wiper");
      return [{ position, size: wiper ? `${value}"` : String(value), adapter: wiper && position !== "wiper_rear" ? data.wiper_adapter : "", note: data.note }];
    });
    if (fitments.length === 0) problems.push(`Row ${row}: no sizes`);
    return [{ make: data.make, model: data.model, year_from: data.year_from, year_to: data.year_to, fitments }];
  });
  if (problems.length > 0) throw new Error(`${problems.join("\n")}\nNothing was saved.`);
  console.log(`${vehicles.length} vehicles, ${vehicles.reduce((sum, { fitments }) => sum + fitments.length, 0)} sizes. The file is fine.`);
  if (!args.write) return console.log("Add --write to save them.");

  const credentials = adminCredentials();
  if (!credentials) throw new Error("No keys. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY to .env.local.");
  const client = createClient(credentials.url, credentials.key, { auth: { persistSession: false, autoRefreshToken: false } });
  const BATCH = 200;
  for (let from = 0; from < vehicles.length; from += BATCH) {
    const batch = vehicles.slice(from, from + BATCH);
    const saved = await client.from("vehicles")
      .upsert(batch.map(({ make, model, year_from, year_to }) => ({ make, model, year_from, year_to, source: "csv" })), { onConflict: "make,model,year_from,year_to" })
      .select("id, make, model, year_from, year_to");
    if (saved.error) throw new Error(`Vehicles from row ${from + 2}: ${saved.error.message}`);
    const ids = new Map(saved.data.map((row) => [[row.make, row.model, row.year_from, row.year_to].join("|"), row.id as string]));
    const rows = batch.flatMap((car) => car.fitments.map((fitment) => ({ ...fitment, vehicle_id: ids.get([car.make, car.model, car.year_from, car.year_to].join("|"))!, source: "csv" })));
    const removed = await client.from("vehicle_fitments").delete().in("vehicle_id", [...ids.values()]);
    if (removed.error) throw new Error(`Old sizes from row ${from + 2}: ${removed.error.message}`);
    const added = await client.from("vehicle_fitments").insert(rows);
    if (added.error) throw new Error(`Sizes from row ${from + 2}: ${added.error.message}. Run the same file again.`);
    console.log(`Saved ${Math.min(from + BATCH, vehicles.length)} of ${vehicles.length}`);
  }
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
