import type { StoredImage } from "./images";
import type { CatalogueProduct } from "./types";

/** "260W, 6500K": the line under the title on a card. */
function keySpecs(product: CatalogueProduct): string {
  const value = (label: string) => product.specs.find((spec) => spec.label === label)?.value;
  return [value("Power"), value("Color temperature"), value("Size")]
    .filter((fact): fact is string => fact !== undefined && fact.length <= 32).slice(0, 2).join(", ");
}

/** The argument of the import_product() database function. Keys left out keep what is stored. */
export function toPayload(product: CatalogueProduct, images: StoredImage[]) {
  return {
    source: product.source,
    source_product_id: product.sourceProductId,
    source_handle: product.sourceHandle,
    source_url: product.sourceUrl,
    source_title: product.sourceTitle,
    brand: product.brand,
    slug: product.slug,
    title: product.title,
    key_specs: product.keySpecs ?? (keySpecs(product) || undefined),
    short_description: product.shortDescription,
    description_md: product.descriptionMd,
    warranty: product.specs.find((spec) => spec.label === "Warranty")?.value,
    primary_category: product.primaryCategory,
    categories: product.categories,
    is_best_seller: product.isBestSeller,
    is_published: product.isPublished,
    options: product.options,
    variants: product.variants.map((variant) => ({
      source_variant_id: variant.sourceVariantId,
      sku: variant.sku,
      options: variant.options,
      price_usd_minor: variant.priceUsdMinor,
      compare_at_usd_minor: variant.compareAtUsdMinor,
      available: variant.available,
      lead_time_note: variant.leadTimeNote,
      weight_grams: variant.weightGrams,
      position: variant.position,
    })),
    specs: product.specs,
    box_contents: product.boxContents,
    ...(product.fitment && { fitment: product.fitment }),
    ...(product.features && {
      features: product.features.map(({ title, body, image: source }) => {
        const image = images.find((entry) => entry.source === source);
        return { title, body, ...(image && { image: { path: image.storagePath, alt: image.alt, width: image.width, height: image.height, fit: image.fit ?? "contain" } }) };
      }),
    }),
    ...(!product.keepImages && {
      images: images.map((image, position) => ({
        storage_path: image.storagePath,
        alt: image.alt,
        width: image.width,
        height: image.height,
        fit: image.fit ?? "contain",
        position,
        kind: image.kind,
        is_published: image.isPublished,
        source_url: /^https?:/.test(image.source) ? image.source : null,
        source_variant_id: image.sourceVariantIds[0] ?? null,
        content_hash: image.contentHash,
      })),
    }),
  };
}

export type ImportPayload = ReturnType<typeof toPayload>;
