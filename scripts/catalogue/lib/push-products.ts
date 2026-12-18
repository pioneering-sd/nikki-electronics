import { estimateBytes } from "./estimate";
import { storeImages } from "./images";
import { toPayload } from "./payload";
import type { Store } from "./store";
import type { CatalogueProduct } from "./types";

const STORAGE_WARNING_MB = 800;

/** Problems the database would refuse, found before anything is sent. */
export function findProblems(products: CatalogueProduct[]): string[] {
  const problems: string[] = [];
  const slugs = new Set<string>();
  for (const product of products) {
    const report = (text: string) => problems.push(`${product.title}: ${text}`);
    if (slugs.has(product.slug)) report(`the address "${product.slug}" is used twice`);
    slugs.add(product.slug);
    if (product.variants.length === 0) report("no variants");
    if (product.isPublished && !product.primaryCategory) report("published without a category");
    if (product.variants.some(({ priceUsdMinor }) => !Number.isInteger(priceUsdMinor) || priceUsdMinor <= 0)) report("a variant has no price");
    if (product.isPublished && product.source !== "seed_dummy" && product.images.length === 0 && !product.keepImages) report("published without a photo");
    const labels = product.specs.map((spec) => spec.label);
    if (new Set(labels).size < labels.length) report("a spec label appears twice");
    const choices = product.variants.map((variant) => JSON.stringify(Object.entries(variant.options).sort()));
    if (new Set(choices).size < choices.length) report("two variants have the same options");
  }
  return problems;
}

export async function pushProducts(products: CatalogueProduct[], store: Store | null, { dryRun }: { dryRun: boolean }): Promise<void> {
  const problems = findProblems(products);
  if (problems.length > 0) throw new Error(`Nothing was pushed. Fix these first:\n${problems.map((line) => `  ${line}`).join("\n")}`);

  const images = products.flatMap((product) => product.images);
  const megabytes = Math.round(images.reduce((total, image) => total + estimateBytes(image), 0) / 1e6);
  console.log(`${products.length} products, ${products.flatMap((product) => product.variants).length} variants, ${images.length} images, about ${megabytes} MB of storage.`);
  if (megabytes > STORAGE_WARNING_MB) console.log(`That is over ${STORAGE_WARNING_MB} MB. The Supabase free plan holds 1 GB.`);

  if (!store && !dryRun) throw new Error("No keys. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY to .env.local.");
  const stored = new Map((await store?.listProducts())?.map((product) => [`${product.source}:${product.sourceProductId}`, product]));
  const existingFor = (product: CatalogueProduct) => stored.get(`${product.source}:${product.sourceProductId}`);

  if (dryRun) {
    const existing = products.map(existingFor);
    const edited = existing.filter((product) => product?.manuallyEdited).length;
    const found = existing.filter(Boolean).length;
    console.log(store
      ? `Dry run on ${store.name}: would create ${products.length - found}, update ${found - edited}, skip ${edited} edited by hand. Nothing was sent.`
      : "Dry run without keys: the file is valid. Nothing was sent.");
    return;
  }

  const counts = { created: 0, updated: 0, skipped: 0 };
  const failures: string[] = [];
  for (const [index, product] of products.entries()) {
    const existing = existingFor(product);
    let outcome: keyof typeof counts | "failed" = "skipped";
    try {
      if (!existing?.manuallyEdited) {
        const placed = await storeImages(product, existing, store!);
        outcome = await store!.importProduct(toPayload(product, placed));
      }
      counts[outcome] += 1;
    } catch (error) {
      outcome = "failed";
      failures.push(`${product.title}: ${(error as Error).message}`);
    }
    console.log(`${String(index + 1).padStart(4)}/${products.length} ${outcome} ${product.slug}`);
    // Ten failures and no success means the setup is wrong, not the products.
    if (failures.length >= 10 && counts.created + counts.updated === 0) break;
  }
  console.log(`Created ${counts.created}, updated ${counts.updated}, skipped ${counts.skipped} edited by hand, failed ${failures.length}.`);
  if (failures.length > 0) {
    console.error(`Run the same command again to retry. Failed:\n${failures.map((line) => `  ${line}`).join("\n")}`);
    process.exitCode = 1;
  }
}
