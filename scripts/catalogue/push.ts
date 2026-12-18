/**
 * Stage 4. Sends the reviewed catalogue and Diode's own products to Supabase.
 *   --dry-run          check the file and say what would happen
 *   --limit <n>        only the first n products
 *   --only <handle>    one product, by X7 handle or by its address on this site
 */
import { readFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { diodeProducts } from "./diode-products";
import { normalisedFile } from "./lib/paths";
import { pushProducts } from "./lib/push-products";
import { supabaseStore } from "./lib/store";
import type { CatalogueProduct } from "./lib/types";

const { values: args } = parseArgs({
  options: { "dry-run": { type: "boolean", default: false }, limit: { type: "string" }, only: { type: "string" } },
});

async function main() {
  const limit = args.limit === undefined ? Infinity : Number(args.limit);
  if (!(limit >= 1)) throw new Error("--limit needs a number of 1 or more.");
  const imported = JSON.parse(await readFile(normalisedFile, "utf8")) as CatalogueProduct[];
  const products = [...imported, ...diodeProducts]
    .filter((product) => !args.only || product.sourceHandle === args.only || product.slug === args.only)
    .slice(0, limit)
    .map((product) => ({ ...product, images: product.images.filter((image) => image.isPublished) }));
  if (products.length === 0) throw new Error(`No product called ${args.only}.`);
  await pushProducts(products, supabaseStore(), { dryRun: args["dry-run"] });
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
