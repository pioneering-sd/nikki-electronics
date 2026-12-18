/**
 * Stage 2. Turns the saved X7 JSON into data/catalogue.normalised.json.
 * Works offline. `--from-dir <folder>` reads raw files exported by hand instead
 * of data/x7-raw: products/*.json, and either membership.json or collections/<handle>/*.json.
 */
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { dataDir, excludedImagesFile, normalisedFile, overridesFile, rawDir, SOURCE_HOST } from "./lib/paths";
import type { RawProduct } from "./lib/raw-types";
import type { CatalogueProduct, CatalogueSpec } from "./lib/types";
import { parentOnly, placeProduct } from "./rules/categories";
import { parseDescription } from "./rules/description";
import { cleanTitle, slugify } from "./rules/titles";

const { values: args } = parseArgs({ options: { "from-dir": { type: "string" } } });
const inputDir = args["from-dir"] ?? rawDir;

async function readProducts(folder: string): Promise<RawProduct[]> {
  const files = (await readdir(folder)).filter((file) => file.endsWith(".json"));
  const pages = await Promise.all(files.map(async (file) => JSON.parse(await readFile(join(folder, file), "utf8")) as { products: RawProduct[] }));
  const unique = new Map(pages.flatMap((page) => page.products).map((product) => [product.id, product]));
  return [...unique.values()];
}

async function readMembership(): Promise<Map<string, string[]>> {
  const file = join(inputDir, "membership.json");
  const byCollection: Record<string, string[]> = {};
  if (existsSync(file)) Object.assign(byCollection, JSON.parse(await readFile(file, "utf8")));
  else {
    for (const handle of await readdir(join(inputDir, "collections"))) {
      byCollection[handle] = (await readProducts(join(inputDir, "collections", handle))).map((product) => product.handle);
    }
  }
  const byProduct = new Map<string, string[]>();
  for (const [collection, handles] of Object.entries(byCollection)) {
    for (const handle of handles) byProduct.set(handle, [...(byProduct.get(handle) ?? []), collection]);
  }
  return byProduct;
}

const optionNames: Record<string, string> = { "bulb size": "Bulb size", "颜色": "Version", size: "Size", color: "Color", brackets: "Bracket", beam: "Beam", "drive option": "Drive side", "color temperature": "Color temperature" };
/** Projectors list their lens diameter under "Bulb Size". */
const optionName = ({ name, values }: { name: string; values: string[] }) =>
  /^bulb size$/i.test(name.trim()) && values.every((value) => /inch/i.test(value)) ? "Lens size" : (optionNames[name.trim().toLowerCase()] ?? name.trim());
const optionValue = (value: string) =>
  value.replace(/（/g, "(").replace(/）/g, ")").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")").replace(/\s*\+\s*/g, " + ").replace(/(\S)\(/g, "$1 (")
    .replace(/(\d)MM\b/g, "$1mm").replace(/\bMIni\b/, "Mini").replace(/\binch\b/i, "inch").replace(/^Gt7$/, "GT7").replace(/\s+/g, " ").trim();

const cents = (price: string) => Math.round(Number(price) * 100);

/** Plain facts in one sentence. Claims such as "300% brighter" never reach it. */
function summarise(title: string, specs: CatalogueSpec[], options: CatalogueProduct["options"]): string {
  const spec = (label: string) => specs.find((entry) => entry.label === label)?.value;
  const name = title.replace(/, \d+W$/, "");
  const power = spec("Power")?.replace(/^(\d+W)$/, "$1");
  const facts = [power, spec("Light output"), spec("Color temperature"), spec("Waterproof rating"), spec("Voltage")]
    .filter((fact): fact is string => Boolean(fact) && fact!.length <= 48).slice(0, 3);
  const bulbs = options.find((option) => option.name === "Bulb size")?.values ?? [];
  const sizes = bulbs.length > 1 ? ` Available in ${bulbs.length} bulb sizes.` : "";
  return `${name}${facts.length > 0 ? `: ${facts.join("; ")}` : ""}.${sizes}`;
}

const fileName = (url: string) => new URL(url).pathname.split("/files/").pop()!;

function normalise(raw: RawProduct, collections: string[], overrides: Record<string, string>, excluded: Set<string>): CatalogueProduct {
  const flags: string[] = [];
  const { primary, all } = placeProduct(collections);
  const { specs, boxContents, prose, removed } = parseDescription(raw.body_html ?? "");
  const power = specs.find((spec) => spec.label === "Power")?.value ?? "";
  const ruled = cleanTitle(raw.title, primary, /(\d+)W/.exec(power)?.[1] ?? null);
  const title = overrides[raw.handle] ?? ruled ?? raw.title.replace(/^X-7SEVEN\s+/i, "");
  if (!overrides[raw.handle] && !ruled) flags.push("No title rule matched, source title kept");

  const titleWatts = /\b(\d+)\s?w\b/i.exec(raw.title)?.[1];
  const specWatts = [...power.matchAll(/(\d+)\s?W/gi)].map((match) => match[1]);
  if (titleWatts && specWatts.length > 0 && !specWatts.includes(titleWatts)) flags.push(`Title says ${titleWatts}W, description says ${power}`);

  const realOptions = raw.options.filter((option) => !(option.name === "Title" && option.values.join() === "Default Title"));
  const options = realOptions.map((option) => ({ name: optionName(option), values: option.values.map(optionValue) }));
  const lens = options.find((option) => option.name === "Lens size")?.values ?? [];
  const specSize = specs.find((spec) => spec.label === "Size")?.value;
  if (lens.length > 0 && specSize && !lens.some((size) => specSize.startsWith(size))) flags.push(`Option says ${lens.join(", ")}, description says ${specSize}`);
  const handleWatts = /\b(\d+)w\b/.exec(raw.handle.replace(/-/g, " "))?.[1];
  if (!titleWatts && handleWatts && specWatts.length > 0 && !specWatts.includes(handleWatts)) flags.push(`Page address says ${handleWatts}W, description says ${power}`);
  if (removed.some((item) => item.reason === "Regional heading")) flags.push("Source lists two regional versions, the first one was used");
  const alone = raw.variants.map((variant) => variant.sku?.trim()).filter(Boolean);
  if (new Set(alone).size !== alone.length) flags.push("The same SKU is on several variants");

  const variants = raw.variants.map((variant, position) => ({
    sourceVariantId: String(variant.id),
    sku: variant.sku?.trim() || null,
    options: Object.fromEntries(realOptions.map((option) => [
      optionName(option), optionValue([variant.option1, variant.option2, variant.option3][option.position - 1] ?? ""),
    ])),
    priceUsdMinor: cents(variant.price),
    compareAtUsdMinor: variant.compare_at_price ? cents(variant.compare_at_price) : null,
    available: variant.available,
    leadTimeNote: null,
    weightGrams: variant.grams > 0 ? variant.grams : null,
    position,
  }));
  if (variants.every((variant) => !variant.available)) flags.push("Every variant is sold out");
  if (variants.some((variant) => variant.priceUsdMinor <= 0)) flags.push("No price");
  if (raw.images.length === 0) flags.push("No image");
  if (!primary) flags.push("No primary category");
  if (collections.every((collection) => parentOnly.has(collection))) flags.push("Only in broad collections");

  return {
    source: "x7_import",
    sourceProductId: String(raw.id),
    sourceHandle: raw.handle,
    sourceUrl: `${SOURCE_HOST}/products/${raw.handle}`,
    brand: "x-7seven",
    slug: "",
    title,
    sourceTitle: raw.title,
    shortDescription: summarise(title, specs, options),
    // Short source lines read better as a list. One line alone stays a sentence.
    descriptionMd: prose.length > 1 ? prose.map((line) => `- ${line}`).join("\n") : (prose[0] ?? ""),
    primaryCategory: primary,
    categories: all,
    options,
    variants,
    images: raw.images.map((image, index) => ({
      source: image.src, width: image.width, height: image.height, alt: `${title} view ${index + 1}`, position: index,
      kind: "gallery", isPublished: !excluded.has(fileName(image.src)), sourceVariantIds: image.variant_ids.map(String),
    })),
    specs,
    boxContents: boxContents.filter((item, index) => item && boxContents.indexOf(item) === index),
    isBestSeller: /best[ -]?seller/i.test([raw.title, raw.handle, ...raw.tags].join(" ")),
    isPublished: Boolean(primary) && raw.images.some((image) => !excluded.has(fileName(image.src))) && variants.every((variant) => variant.priceUsdMinor > 0),
    removed,
    flags,
  };
}

/** Two products can clean up to one title. The second takes its product id, so slugs never depend on order. */
function assignSlugs(products: CatalogueProduct[]) {
  const byTitle = Map.groupBy(products, (product) => slugify(product.title));
  for (const [slug, group] of byTitle) {
    for (const product of group) {
      product.slug = group.length === 1 ? slug : `${slug}-${product.sourceProductId.slice(-4)}`;
      if (group.length > 1) product.flags.push(`Title shared by ${group.length} products`);
    }
  }
}

async function main() {
  const [products, membership] = await Promise.all([readProducts(join(inputDir, "products")), readMembership()]);
  const overrides = JSON.parse(await readFile(overridesFile, "utf8").catch(() => "{}")) as Record<string, string>;
  const unknown = Object.keys(overrides).filter((handle) => !products.some((product) => product.handle === handle));
  if (unknown.length > 0) console.warn(`title-overrides.json names handles that do not exist: ${unknown.join(", ")}`);

  const excluded = new Set(Object.values(JSON.parse(await readFile(excludedImagesFile, "utf8").catch(() => "{}")) as Record<string, string[]>).flat());
  const normalised = products.map((product) => normalise(product, membership.get(product.handle) ?? [], overrides, excluded));
  assignSlugs(normalised);
  await mkdir(dataDir, { recursive: true });
  await writeFile(normalisedFile, JSON.stringify(normalised, null, 2));
  console.log(`${normalised.length} products written to data/catalogue.normalised.json`);
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exit(1);
});
