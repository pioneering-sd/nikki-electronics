/** Stage 3. Writes data/import-review.md and .csv for a person to read before anything is pushed. */
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { estimateBytes } from "./lib/estimate";
import { dataDir, excludedImagesFile, normalisedFile, rawDir } from "./lib/paths";
import type { CatalogueProduct } from "./lib/types";

const cell = (text: unknown) => String(text ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
const table = (head: string[], rows: unknown[][]) =>
  [`| ${head.join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`, ...rows.map((row) => `| ${row.map(cell).join(" | ")} |`)].join("\n");
const csvCell = (text: unknown) => `"${String(text ?? "").replace(/"/g, '""')}"`;
const dollars = (minor: number) => `$${(minor / 100).toFixed(2)}`;
const priceRange = ({ variants }: CatalogueProduct) => {
  const prices = variants.map((variant) => variant.priceUsdMinor);
  const [low, high] = [Math.min(...prices), Math.max(...prices)];
  return low === high ? dollars(low) : `${dollars(low)} to ${dollars(high)}`;
};
const listOr = (rows: string[], none: string) => (rows.length > 0 ? rows.join("\n") : none);

async function main() {
  const products = JSON.parse(await readFile(normalisedFile, "utf8")) as CatalogueProduct[];
  const crawl = JSON.parse(await readFile(join(rawDir, "summary.json"), "utf8").catch(() => "null")) as
    { collections: number; products: number; sitemap: number; currency: string; crawledAt: string; missingFromFeed: string[]; missingFromSitemap: string[] } | null;

  const variants = products.flatMap((product) => product.variants);
  const images = products.flatMap((product) => product.images);
  const megabytes = images.reduce((total, image) => total + estimateBytes(image), 0) / 1e6;
  const soldOut = products.filter((product) => product.variants.every((variant) => !variant.available));
  const held = products.filter((product) => !product.isPublished);
  const hidden = products.flatMap((product) => product.images.filter((image) => !image.isPublished).map((image) => ({ product, image })));
  const reasons = Object.entries(JSON.parse(await readFile(excludedImagesFile, "utf8").catch(() => "{}")) as Record<string, string[]>);
  const excluded = reasons.map(([reason, files]) => {
    const matching = hidden.filter(({ image }) => files.some((file) => image.source.includes(`/files/${file}`)));
    return [reason, new Set(matching.map(({ product }) => product.slug)).size, matching.length];
  });
  const removed = products.flatMap((product) => product.removed.map((item) => [product.title, item.reason, item.text]));
  const warranties = Map.groupBy(products, (product) => product.specs.find((spec) => spec.label === "Warranty")?.value ?? "Not stated");
  const byCategory = Map.groupBy(products, (product) => product.primaryCategory ?? "none");
  const withProblem = (flag: string) => products.filter((product) => product.flags.includes(flag)).map((product) => `- ${product.title}`);
  const quiet = new Set(["Every variant is sold out"]);
  const checks = products.flatMap((product) => product.flags.filter((flag) => !quiet.has(flag)).map((flag) => [product.title, flag, product.sourceUrl]));

  const report = `# X-7SEVEN import review

Nothing has been pushed. ${crawl ? `Crawled ${crawl.crawledAt.slice(0, 10)}, prices in ${crawl.currency} from X7's US store.` : "Built from files exported by hand."}

## Counts

${table(["What", "Number"], [
    ["Collections", crawl?.collections ?? "not crawled"],
    ["Products in the sitemap", crawl?.sitemap ?? "not crawled"],
    ["Products fetched", crawl?.products ?? products.length],
    ["Products normalised", products.length],
    ["Held back, not published", held.length],
    ["Variants", variants.length],
    ["Variants available", variants.filter((variant) => variant.available).length],
    ["Products with every variant sold out", soldOut.length],
    ["Variants with a SKU", variants.filter((variant) => variant.sku).length],
    ["Gallery images", images.length],
    ["Pictures left out", hidden.length],
    ["Images inside descriptions", products.flatMap((product) => product.images).filter((image) => image.kind === "description").length],
    ["Estimated storage, two sizes each", `${Math.round(megabytes)} MB`],
  ])}

${crawl && (crawl.missingFromFeed.length > 0 || crawl.missingFromSitemap.length > 0)
    ? `**The feed and sitemap differ.** Missing from feed: ${crawl.missingFromFeed.join(", ") || "none"}. Missing from sitemap: ${crawl.missingFromSitemap.join(", ") || "none"}.`
    : ""}

## Needs a decision

1. **Prices are X7's own retail prices.** They are placeholders until the client confirms every price.
2. **${soldOut.length} of ${products.length} products are completely sold out on X7.** They import as "Out of stock". Decide whether to show or hide them.
3. **Warranty periods are X7's promises**, copied into the specs: ${[...warranties].map(([period, group]) => `${period} (${group.length})`).join(", ")}. The client has to confirm what they will honour.
4. **Lumen and wattage figures are X7's claims** and have not been checked.
5. **Many pictures are X7 sales graphics.** They carry the X-7SEVEN logo or watermark and claims such as "300% brighter". Pictures with contact details or QR codes are left out, see below. A few OEM products show a box marked "YOUR LOGO".

## Products by primary category

${table(["Category", "Products", "Sold out"], [...byCategory].sort().map(([slug, group]) => [slug, group.length, group.filter((product) => soldOut.includes(product)).length]))}

## Problems

**No price**
${listOr(withProblem("No price"), "None.")}

**No image**
${listOr(withProblem("No image"), "None.")}

**No primary category**
${listOr(withProblem("No primary category"), "None.")}

**Same title or duplicate slug**
${listOr(products.filter((product) => product.flags.some((flag) => flag.startsWith("Title shared"))).map((product) => `- ${product.title} (${product.slug})`), "None.")}

## Source data that contradicts itself

${checks.length > 0 ? table(["Product", "What to check", "Source"], checks) : "None."}

## Text removed

${removed.length > 0 ? table(["Product", "Reason", "Removed line"], removed) : "Nothing was removed."}

## Pictures left out

Screened by eye on small previews on 19 December 2026. To bring one back, delete its file name from \`data/excluded-images.json\` and normalise again.

${excluded.length > 0 ? table(["Reason", "Products", "Pictures"], excluded) : "None."}

## Titles

Fix any of these in \`data/title-overrides.json\`, keyed by the last part of the source address.

${table(["Proposed title", "Source title", "Category", "Price", "Variants"], products.map((product) => [product.title, product.sourceTitle, product.primaryCategory, priceRange(product), product.variants.length]))}
`;

  const head = ["source_handle", "source_title", "title", "slug", "primary_category", "categories", "price", "variants", "available", "images", "published", "warranty", "flags"];
  const rows = products.map((product) => [
    product.sourceHandle, product.sourceTitle, product.title, product.slug, product.primaryCategory, product.categories.join(" "), priceRange(product),
    product.variants.length, product.variants.filter((variant) => variant.available).length, product.images.length, product.isPublished,
    product.specs.find((spec) => spec.label === "Warranty")?.value, product.flags.join("; "),
  ]);
  await writeFile(join(dataDir, "import-review.md"), report);
  await writeFile(join(dataDir, "import-review.csv"), [head, ...rows].map((row) => row.map(csvCell).join(",")).join("\n") + "\n");
  console.log("Wrote data/import-review.md and data/import-review.csv");
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exit(1);
});
