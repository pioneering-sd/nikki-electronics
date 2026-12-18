/**
 * Stage 1. Saves the public X7 storefront JSON under data/x7-raw.
 * Safe to stop and run again: anything already saved is not fetched twice.
 * Delete data/x7-raw to start fresh.
 */
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { BlockedError, cached } from "./lib/fetch-polite";
import { rawDir } from "./lib/paths";
import { isAllowed } from "./lib/robots";
import type { RawCollection, RawProduct } from "./lib/raw-types";

const PAGE = 250;
/** Prices follow the visitor's country. The US store is the USD base price, with no conversion. */
const US_STORE = "country=US";

async function pages(path: string, folder: string): Promise<RawProduct[]> {
  const all: RawProduct[] = [];
  for (let page = 1; ; page += 1) {
    const body = await cached(`${path}?limit=${PAGE}&page=${page}&${US_STORE}`, `${folder}/page-${page}.json`);
    const { products } = JSON.parse(body) as { products: RawProduct[] };
    all.push(...products);
    if (products.length < PAGE) return all;
  }
}

async function sitemapHandles(): Promise<string[]> {
  const index = await cached("/sitemap.xml", "sitemap.xml");
  const files = [...index.matchAll(/<loc>(https:\/\/www\.x7seven\.com\/sitemap_products_[^<]+)<\/loc>/g)];
  const handles = new Set<string>();
  for (const [position, [, url]] of files.entries()) {
    const body = await cached(url.replace(/&amp;/g, "&"), `sitemap-products-${position + 1}.xml`);
    for (const [, handle] of body.matchAll(/<loc>https:\/\/www\.x7seven\.com\/products\/([^<]+)<\/loc>/g)) {
      handles.add(decodeURIComponent(handle));
    }
  }
  return [...handles];
}

async function main() {
  const robots = await cached("/robots.txt", "robots.txt");
  const needed = ["/collections.json", "/products.json", "/collections/top-level-series/products.json", "/products/a", "/sitemap.xml"];
  const refused = needed.filter((path) => !isAllowed(robots, path));
  if (refused.length > 0) throw new Error(`robots.txt disallows ${refused.join(", ")}. Nothing was crawled.`);

  console.log("Collections");
  const { collections } = JSON.parse(await cached("/collections.json?limit=250", "collections.json")) as { collections: RawCollection[] };
  console.log("Sitemap");
  const listed = await sitemapHandles();
  console.log("Product feed");
  const feed = await pages("/products.json", "products");
  console.log("Collection membership");
  const membership: Record<string, string[]> = {};
  for (const { handle } of collections) {
    membership[handle] = (await pages(`/collections/${handle}/products.json`, `collections/${handle}`)).map((product) => product.handle);
  }
  await writeFile(join(rawDir, "membership.json"), JSON.stringify(membership, null, 2));

  // The feed carries no currency, so one product page has to confirm it.
  const sample = feed[0];
  const html = await cached(`/products/${sample.handle}?${US_STORE}`, "currency-check.html");
  const currencies = [...new Set([...html.matchAll(/"priceCurrency"\s*:\s*"([A-Z]{3})"/g)].map((match) => match[1]))];
  const prices = [...html.matchAll(/"price"\s*:\s*"?([\d.]+)"?/g)].map((match) => Number(match[1]));
  // The page carries prices in dollars in its JSON-LD and in cents in its theme data.
  const samePrice = sample.variants.every(({ price }) => prices.includes(Number(price)) || prices.includes(Math.round(Number(price) * 100)));
  const unconverted = /Shopify\.currency = \{"active":"USD","rate":"1\.0"\}/.test(html);
  if (currencies.join() !== "USD" || !samePrice || !unconverted) {
    throw new Error(`Currency check failed on ${sample.handle}: page says ${currencies.join() || "nothing"}, feed price ${sample.variants[0].price}. Not converting.`);
  }

  const inFeed = new Set(feed.map((product) => product.handle));
  const inSitemap = new Set(listed);
  const summary = {
    crawledAt: new Date().toISOString(),
    collections: collections.length,
    products: inFeed.size,
    sitemap: inSitemap.size,
    missingFromFeed: listed.filter((handle) => !inFeed.has(handle)),
    missingFromSitemap: [...inFeed].filter((handle) => !inSitemap.has(handle)),
    currency: currencies[0],
    currencyCheckedOn: sample.handle,
  };
  await writeFile(join(rawDir, "summary.json"), JSON.stringify(summary, null, 2));
  console.log(summary);
}

main().catch((error: Error) => {
  console.error(error.message);
  if (error instanceof BlockedError) console.error("Run the command again later to resume, or export the files yourself and use catalogue:normalise -- --from-dir <folder>.");
  process.exit(1);
});
