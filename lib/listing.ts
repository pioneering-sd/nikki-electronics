import type { Brand, CategorySlug, ProductSummary } from "./data/types";

/** Listing filters and their URL form, such as ?size=H4,H7&brand=diode&sort=price-asc */
export interface ListingFilters {
  category: string[];
  brand: string[];
  size: string[];
  adapter: string[];
  min: number | null;
  max: number | null;
  inStock: boolean;
  sort: SortKey;
}

export const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
  { value: "name", label: "Name, A to Z" },
] as const;

export type SortKey = (typeof sortOptions)[number]["value"];
export type ListKey = "category" | "brand" | "size" | "adapter";

export const emptyFilters: ListingFilters = {
  category: [], brand: [], size: [], adapter: [], min: null, max: null, inStock: false, sort: "featured",
};

/** Blade lengths drop the inch mark in URLs: 22" becomes 22. */
export const sizeKey = (size: string) => size.replace('"', "");
export const isLength = (size: string) => size.endsWith('"');
export const brandKey = (brand: Brand) => brand.toLowerCase();

export function parseFilters(params: URLSearchParams): ListingFilters {
  const list = (key: ListKey) => params.get(key)?.split(",").filter(Boolean) ?? [];
  const number = (key: string) => {
    const value = Number.parseFloat(params.get(key) ?? "");
    return Number.isFinite(value) && value >= 0 ? value : null;
  };
  const sort = params.get("sort");
  return {
    category: list("category"),
    brand: list("brand"),
    size: list("size"),
    adapter: list("adapter"),
    min: number("min"),
    max: number("max"),
    inStock: params.get("stock") === "1",
    sort: sortOptions.some((option) => option.value === sort) ? (sort as SortKey) : "featured",
  };
}

/** Writes filters back, keeping unrelated parameters such as the search term. */
export function writeFilters(filters: ListingFilters, base: URLSearchParams): string {
  const params = new URLSearchParams(base);
  const put = (key: string, value: string | null) => (value ? params.set(key, value) : params.delete(key));
  for (const key of ["category", "brand", "size", "adapter"] as const) put(key, filters[key].join(","));
  put("min", filters.min?.toString() ?? null);
  put("max", filters.max?.toString() ?? null);
  put("stock", filters.inStock ? "1" : null);
  put("sort", filters.sort === "featured" ? null : filters.sort);
  return params.toString().replace(/%2C/g, ",");
}

export function countActive(filters: ListingFilters): number {
  return (
    filters.category.length + filters.brand.length + filters.size.length + filters.adapter.length +
    (filters.min !== null || filters.max !== null ? 1 : 0) + (filters.inStock ? 1 : 0)
  );
}

const sorters: Record<SortKey, (a: ProductSummary, b: ProductSummary) => number> = {
  featured: (a, b) => Number(b.inStock) - Number(a.inStock) || Number(b.isBestSeller) - Number(a.isBestSeller),
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  "price-asc": (a, b) => a.price.usd - b.price.usd,
  "price-desc": (a, b) => b.price.usd - a.price.usd,
  name: (a, b) => a.name.localeCompare(b.name),
};

export function applyFilters(products: ProductSummary[], filters: ListingFilters): ProductSummary[] {
  const overlaps = (wanted: string[], values: string[]) =>
    wanted.length === 0 || values.some((value) => wanted.includes(value));
  return products
    .filter(
      (product) =>
        overlaps(filters.category, [product.category]) &&
        overlaps(filters.brand, [brandKey(product.brand)]) &&
        overlaps(filters.size, product.sizes.map(sizeKey)) &&
        overlaps(filters.adapter, product.adapters) &&
        (filters.min === null || product.price.usd >= filters.min) &&
        (filters.max === null || product.price.usd <= filters.max) &&
        (!filters.inStock || (product.inStock && overlaps(filters.size, product.sizesInStock.map(sizeKey)))),
    )
    .sort(sorters[filters.sort]);
}

export interface Facets {
  categories: { value: CategorySlug; label: string; count: number }[];
  brands: { value: string; label: string; count: number }[];
  sockets: string[];
  lengths: string[];
  adapters: string[];
  price: { min: number; max: number };
}

const categoryLabels: Record<CategorySlug, string> = {
  "led-headlights": "LED headlights",
  "fog-lights": "Fog lights",
  "wiper-blades": "Wiper blades",
  "floor-mats": "Floor mats",
  accessories: "Accessories",
};

const tally = <T extends string>(values: T[]) => {
  const counts = new Map<T, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts.entries()];
};

/** Only the filters that make sense for the products on the page. */
export function buildFacets(products: ProductSummary[]): Facets {
  const sizes = [...new Set(products.flatMap((product) => product.sizes))];
  const prices = products.map((product) => product.price.usd);
  const numeric = (a: string, b: string) => a.localeCompare(b, "en", { numeric: true });
  return {
    categories: tally(products.map((product) => product.category)).map(([value, count]) => ({ value, label: categoryLabels[value], count })),
    brands: tally(products.map((product) => product.brand)).map(([label, count]) => ({ value: brandKey(label), label, count })),
    sockets: sizes.filter((size) => !isLength(size)).sort((a, b) => Number(b.startsWith("H")) - Number(a.startsWith("H")) || numeric(a, b)),
    lengths: sizes.filter(isLength).sort(numeric),
    adapters: [...new Set(products.flatMap((product) => product.adapters))].sort(numeric),
    price: { min: Math.floor(Math.min(...prices, Infinity)), max: Math.ceil(Math.max(...prices, 0)) },
  };
}
