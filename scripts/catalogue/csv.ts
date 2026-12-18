/**
 * Loads products from a spreadsheet saved as CSV. See docs/CATALOGUE.md.
 *   npm run catalogue:csv -- products.csv photos/ --dry-run
 * One line per variant. Lines with the same title and brand are one product.
 */
import { readFile } from "node:fs/promises";
import { join, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import sharp from "sharp";
import { categoryPaths, findCategory } from "./lib/category-paths";
import { manualIds } from "./lib/manual-ids";
import { parseCsv, type CsvRow } from "./lib/parse-csv";
import { pushProducts } from "./lib/push-products";
import { supabaseStore } from "./lib/store";
import type { CatalogueImage, CatalogueProduct, CatalogueVariant } from "./lib/types";
import { slugify } from "./rules/titles";

const brands: Record<string, string> = { "diode": "diode", "x-7seven": "x-7seven" };
const columns = [
  "title", "brand", "category", "sku", "option1_name", "option1_value", "option2_name", "option2_value", "option3_name", "option3_value",
  "price_usd", "availability", "short_description", "specs", "box_contents", "images",
];
const required = ["title", "brand", "category", "price_usd", "availability"];
/** Written once per product. Later lines may leave them empty or repeat them. */
const shared = ["category", "short_description", "specs", "box_contents", "images"];
const inStock: Record<string, boolean> = { "in stock": true, "yes": true, "out of stock": false, "sold out": false, "no": false };
const list = (text: string) => text.split(";").map((item) => item.trim()).filter(Boolean);

const errors: string[] = [];
const fail = (row: number, text: string) => errors.push(`Row ${row}: ${text}`);

function readVariant({ row, cells }: CsvRow, position: number, slug: string): CatalogueVariant {
  const price = cells.price_usd.replace(/^\$/, "");
  if (!/^\d+(\.\d{1,2})?$/.test(price) || Number(price) === 0) fail(row, `price_usd is "${cells.price_usd}". Write a US dollar amount such as 14 or 14.50.`);
  const available = inStock[cells.availability.toLowerCase()];
  if (available === undefined) fail(row, `availability is "${cells.availability}". Write "in stock" or "out of stock".`);
  const options: Record<string, string> = {};
  for (const slot of [1, 2, 3]) {
    const [name, value] = [cells[`option${slot}_name`], cells[`option${slot}_value`]];
    if (Boolean(name) !== Boolean(value)) fail(row, `option${slot} needs both a name and a value.`);
    else if (name in options) fail(row, `the option ${name} is used twice.`);
    else if (name) options[name] = value;
  }
  return {
    sourceVariantId: manualIds(slug).variant(options), sku: cells.sku || null, options,
    priceUsdMinor: Math.round(Number(price) * 100), compareAtUsdMinor: null, available: available ?? false,
    leadTimeNote: null, weightGrams: null, position,
  };
}

async function readImages(names: string[], row: number, folder: string, title: string): Promise<CatalogueImage[]> {
  const images = await Promise.all(names.map(async (name, position): Promise<CatalogueImage | null> => {
    const file = resolve(folder, name);
    if (!file.startsWith(resolve(folder) + sep)) return fail(row, `the photo "${name}" is outside the photo folder.`), null;
    const size = await sharp(file).metadata().catch(() => null);
    if (!size) return fail(row, `the photo "${name}" is missing from the folder, or is not a picture.`), null;
    if (Math.max(size.width, size.height) < 600) console.log(`Row ${row}: "${name}" is small (${size.width} x ${size.height}). 1600 pixels or more looks best.`);
    return { source: join(folder, name), width: size.width, height: size.height, alt: `${title} view ${position + 1}`, position, kind: "gallery", isPublished: true, sourceVariantIds: [] };
  }));
  return images.filter((image) => image !== null);
}

async function readProduct(rows: CsvRow[], folder: string): Promise<CatalogueProduct> {
  const [{ row, cells: first }] = rows;
  const common = Object.fromEntries(shared.map((column) => {
    const values = new Set(rows.map(({ cells }) => cells[column]).filter(Boolean));
    if (values.size > 1) fail(row, `"${first.title}" has different text in ${column} on its lines. Keep one.`);
    return [column, [...values][0] ?? ""];
  }));

  const brand = brands[first.brand.toLowerCase()];
  if (!brand) fail(row, `the brand "${first.brand}" is not known. Use Diode or X-7SEVEN.`);
  const category = findCategory(common.category);
  if (!category) fail(row, `the category "${common.category}" is not known. Use one of: ${[...categoryPaths.keys()].join("; ")}.`);

  const slug = slugify(`${brand} ${first.title}`);
  const variants = rows.map((entry, position) => readVariant(entry, position, slug));
  const names = [...new Set(variants.flatMap((variant) => Object.keys(variant.options)))];
  const seen = new Set<string>();
  variants.forEach((variant, index) => {
    if (Object.keys(variant.options).length !== names.length) fail(rows[index].row, `every line of "${first.title}" needs the same options: ${names.join(", ")}.`);
    if (seen.has(variant.sourceVariantId)) fail(rows[index].row, "same title and options as an earlier line.");
    seen.add(variant.sourceVariantId);
  });

  const specs = list(common.specs).map((item) => {
    const [label, ...value] = item.split(":").map((part) => part.trim());
    if (!label || !value.join()) fail(row, `the spec "${item}" needs the form Label: value.`);
    return { label, value: value.join(":"), group: "General" };
  });
  if (new Set(specs.map(({ label }) => label)).size < specs.length) fail(row, "a spec label is used twice.");
  const photos = list(common.images);

  return {
    source: "manual", sourceProductId: manualIds(slug).product, sourceHandle: null, sourceUrl: null,
    brand: brand ?? "", slug, title: first.title, sourceTitle: null, shortDescription: common.short_description, descriptionMd: "",
    primaryCategory: category, categories: category ? [category] : [],
    options: names.map((name) => ({ name, values: [...new Set(variants.map((variant) => variant.options[name]))] })),
    variants, images: await readImages(photos, row, folder, first.title), keepImages: photos.length === 0,
    specs, boxContents: list(common.box_contents), isPublished: true, removed: [], flags: [],
  };
}

async function main() {
  const { values: args, positionals: [file, folder] } = parseArgs({ allowPositionals: true, options: { "dry-run": { type: "boolean", default: false } } });
  if (!file || !folder) throw new Error("Usage: npm run catalogue:csv -- products.csv photos/ [--dry-run]");

  const csv = parseCsv(await readFile(file, "utf8"));
  const missing = columns.filter((column) => !csv.columns.includes(column));
  if (missing.length > 0) throw new Error(`The header is missing: ${missing.join(", ")}. Start from docs/catalogue-template.csv.`);

  const complete = csv.rows.filter(({ row, cells }) => {
    const empty = required.filter((column) => !cells[column] && !shared.includes(column));
    if (empty.length > 0) fail(row, `${empty.join(", ")} empty.`);
    return empty.length === 0;
  });
  const groups = Map.groupBy(complete, ({ cells }) => `${cells.brand} ${cells.title}`.toLowerCase());
  const products: CatalogueProduct[] = [];
  for (const rows of groups.values()) products.push(await readProduct(rows, folder));

  if (errors.length > 0) throw new Error(`Nothing was loaded. ${errors.length} to fix:\n${errors.map((line) => `  ${line}`).join("\n")}`);
  if (products.length === 0) throw new Error("The file has no products.");

  const store = supabaseStore();
  if (store) {
    const known = new Set((await store.listProducts()).filter(({ images }) => images.length > 0).map(({ sourceProductId }) => sourceProductId));
    for (const product of products) {
      // A product without any photo stays hidden until one is added.
      if (product.keepImages && !known.has(product.sourceProductId)) {
        product.isPublished = false;
        console.log(`"${product.title}" has no photo and will stay hidden.`);
      }
    }
  }
  await pushProducts(products, store, { dryRun: args["dry-run"] });
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
