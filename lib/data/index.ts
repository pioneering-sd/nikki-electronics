import "server-only";
import { categories, edits, subcategories } from "./mock/categories";
import { fogLights } from "./mock/fog-lights";
import { headlights } from "./mock/headlights";
import { accessories, floorMats } from "./mock/mats-and-accessories";
import { wipers } from "./mock/wipers";
import type { Category, Collection, Product, ProductSummary } from "./types";

/**
 * Data access layer. Pages import from here and nowhere else.
 * Everything is async already, so each body can be replaced with a Supabase
 * query without touching a page. See README, "Connecting Supabase".
 */
const catalogue: Product[] = [...headlights, ...fogLights, ...wipers, ...floorMats, ...accessories];

const toSummary = (product: Product): ProductSummary => ({
  id: product.id,
  slug: product.slug,
  name: product.name,
  brand: product.brand,
  sku: product.sku,
  category: product.category,
  categoryName: product.categoryName,
  subcategory: product.subcategory,
  keySpecs: product.keySpecs,
  image: product.image,
  price: product.price,
  hasPriceRange: product.hasPriceRange,
  sizes: product.sizes,
  sizesInStock: product.sizesInStock,
  adapters: product.adapters,
  inStock: product.inStock,
  isBestSeller: product.isBestSeller,
  createdAt: product.createdAt,
});

export async function getCategories(): Promise<Category[]> {
  return categories;
}

export async function getCollections(): Promise<Collection[]> {
  return [
    ...categories.map(({ slug, name, description }) => ({ slug, name, description, category: slug })),
    ...subcategories,
    ...edits,
  ];
}

export async function getCollectionBySlug(slug: string): Promise<Collection | null> {
  return (await getCollections()).find((collection) => collection.slug === slug) ?? null;
}

/** Subcategories shown as quick links at the top of a category page. */
export async function getSubcollections(categorySlug: string): Promise<Collection[]> {
  return subcategories.filter((collection) => collection.parent?.slug === categorySlug);
}

export async function getProducts(collectionSlug?: string): Promise<ProductSummary[]> {
  const matches = (product: Product) => {
    switch (collectionSlug) {
      case undefined:
        return true;
      case "best-sellers":
        return product.isBestSeller;
      default:
        return product.category === collectionSlug || product.subcategory === collectionSlug;
    }
  };
  return catalogue.filter(matches).map(toSummary);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return catalogue.find((product) => product.slug === slug) ?? null;
}

export async function getBestSellers(limit = 8): Promise<ProductSummary[]> {
  // One from each category in turn, so the grid shows the whole range.
  const groups = categories.map(({ slug }) => catalogue.filter((product) => product.isBestSeller && product.category === slug));
  const longest = Math.max(...groups.map((group) => group.length));
  return Array.from({ length: longest }, (_, index) => groups.flatMap((group) => group[index] ?? []))
    .flat()
    .slice(0, limit)
    .map(toSummary);
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<ProductSummary[]> {
  const score = (other: Product) =>
    (other.subcategory === product.subcategory ? 2 : 0) +
    (other.category === product.category ? 2 : 0);
  return catalogue
    .filter((other) => other.slug !== product.slug)
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit)
    .map(toSummary);
}

/** Rows for the bulb comparison table on the home page. */
export async function getRangeTable(category: Product["category"]) {
  const spec = (product: Product, label: string) =>
    product.specs.find((entry) => entry.label === label)?.value ?? "";
  return catalogue
    .filter((product) => product.category === category)
    .sort((a, b) => a.price.usd - b.price.usd)
    .map((product) => ({
      slug: product.slug,
      name: product.name.replace(/ (H4 Mini Projector LED|LED Headlight) Bulb$/, ""),
      power: spec(product, "Power").replace(" per pair", ""),
      voltage: spec(product, "Input voltage").replace(" DC", ""),
      sockets: product.sizes,
      price: product.price,
      inStock: product.inStock,
    }));
}

export async function searchProducts(query: string): Promise<ProductSummary[]> {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  return catalogue
    .filter((product) => {
      const haystack = [
        product.name, product.brand, product.sku, product.categoryName, product.subcategory.replace(/-/g, " "),
        product.keySpecs, product.description, ...product.options.flatMap((option) => option.values), ...product.specs.map((spec) => spec.value),
      ].join(" ").toLowerCase();
      return terms.every((term) => haystack.includes(term) || haystack.includes(term.replace(/s$/, "")));
    })
    .map(toSummary);
}

export type * from "./types";
