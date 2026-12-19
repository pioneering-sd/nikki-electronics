/**
 * Loads the sample dealers, vehicles, FAQs, promo and pack codes with
 * source = 'seed_dummy'. Safe to repeat: it replaces its own rows and leaves
 * everything else alone. `-- --clear` only removes them.
 */
import { parseArgs } from "node:util";
import { createClient } from "@supabase/supabase-js";
import { sampleCodes, sampleDealers, sampleFaqs, samplePromo, sampleVehicles } from "@/lib/content/sample";
import { adminCredentials } from "../catalogue/lib/env";

const { values: args } = parseArgs({ options: { clear: { type: "boolean", default: false } } });
const source = "seed_dummy";

async function main() {
  const credentials = adminCredentials();
  if (!credentials) throw new Error("No keys. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY to .env.local.");
  const client = createClient(credentials.url, credentials.key, { auth: { persistSession: false, autoRefreshToken: false } });
  const insert = async (table: string, rows: object[]) => {
    const { error } = await client.from(table).insert(rows);
    if (error) throw new Error(`Could not fill ${table}: ${error.message}`);
    console.log(`${table}: ${rows.length}`);
  };

  const cleared = await client.rpc("clear_sample_content");
  if (cleared.error) throw new Error(`Could not clear the old samples: ${cleared.error.message}. Has the migration been run?`);
  console.log("Old samples removed.");
  if (args.clear) return;

  const promo = await client.from("site_settings").select("key").eq("key", "promo").maybeSingle();
  if (promo.error) throw new Error(promo.error.message);
  if (!promo.data) await insert("site_settings", [{ key: "promo", value: samplePromo, source }]);

  await insert("dealers", sampleDealers.map(({ name, type, region, countryCode, city, address }, position) => ({
    name, type, region, country_code: countryCode, city, address, position, is_published: true, source,
  })));

  // Real answers replace the samples for good, so they are not mixed.
  const written = await client.from("faqs").select("id", { count: "exact", head: true });
  if (written.error) throw new Error(written.error.message);
  if (!written.count) {
    await insert("faqs", sampleFaqs.map(({ group, question, answer }, position) => ({ group, question, answer_md: answer, position, is_published: true, source })));
  }

  const vehicles = sampleVehicles.map((car) => ({ id: crypto.randomUUID(), ...car }));
  await insert("vehicles", vehicles.map(({ id, make, model, yearFrom, yearTo }) => ({ id, make, model, year_from: yearFrom, year_to: yearTo, source })));
  await insert("vehicle_fitments", vehicles.flatMap(({ id, fitments }) => fitments.map((fitment) => ({ vehicle_id: id, ...fitment, source }))));
  await insert("authenticity_codes", sampleCodes.map((code) => ({ code, product_name: "Sample", source })));
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
