/**
 * Diode's own products for the database, taken from the phase 1 mock data.
 * Wipers with client photos are real products with placeholder prices. The rest
 * are placeholders (seed_dummy) until the client sends data. The mock lighting
 * was invented for the design and is left out.
 */
import { join } from "node:path";
import { accessories, floorMats } from "@/lib/data/mock/mats-and-accessories";
import { wipers } from "@/lib/data/mock/wipers";
import type { Product } from "@/lib/data/types";
import { manualIds } from "./lib/manual-ids";
import { root } from "./lib/paths";
import type { CatalogueProduct } from "./lib/types";

const fileOf = (path: string) => join(root, "public/products", path);

function convert(product: Product): CatalogueProduct {
  const isReal = product.category === "wiper-blades" && product.images.length > 0;
  const ids = manualIds(product.slug);
  return {
    source: isReal ? "manual" : "seed_dummy",
    sourceProductId: ids.product,
    sourceHandle: null,
    sourceUrl: null,
    brand: "diode",
    slug: product.slug,
    title: product.name,
    sourceTitle: null,
    shortDescription: product.description,
    descriptionMd: "",
    primaryCategory: product.category,
    categories: [product.category],
    options: product.options.map(({ name, values, control, swatches }) => ({ name, values, control, swatches })),
    variants: product.variants.map((variant, position) => ({
      sourceVariantId: ids.variant(variant.options),
      // The mock SKUs and stock were made up. The client supplies the real ones.
      sku: null,
      options: variant.options,
      priceUsdMinor: Math.round(variant.price.usd * 100),
      compareAtUsdMinor: null,
      available: true,
      leadTimeNote: null,
      weightGrams: null,
      position,
    })),
    images: product.images.map((image, position) => ({
      source: fileOf(image.path), width: image.width, height: image.height, alt: image.alt, fit: image.fit,
      position, kind: "gallery", isPublished: true, sourceVariantIds: [],
    })),
    // No warranty until the client confirms the wording.
    specs: product.specs.filter(({ label }) => label !== "Brand" && label !== "Warranty").map((spec) => ({ ...spec, group: "General" })),
    boxContents: product.inTheBox,
    isBestSeller: product.isBestSeller,
    isPublished: true,
    keySpecs: product.keySpecs,
    fitment: product.fitment,
    features: product.features.map(({ title, body, image }) => ({ title, body, image: image && fileOf(image.path) })),
    removed: [],
    flags: [],
  };
}

export const diodeProducts = [...wipers, ...floorMats, ...accessories].map(convert);
