import { categories } from "./data/mock/categories";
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

export const PAGE_SIZE = 24;

/** Blade lengths drop the inch mark in URLs: 22" becomes 22. */
export const sizeKey = (size: string) => size.replace('"', "");
export const isLength = (size: string) => size.endsWith('"');
/** The values a size in the URL may stand for, since the inch mark was dropped. */
export const sizeValues = (key: string) => [key, `${key}"`];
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

export function parsePage(params: URLSearchParams): number {
  const page = Number(params.get("page") ?? 1);
  return Number.isInteger(page) && page > 0 && page < 1000 ? page : 1;
}

/** Writes filters back, keeping unrelated parameters such as the search term. Starts again at page one. */
export function writeFilters(filters: ListingFilters, base: URLSearchParams): string {
  const params = new URLSearchParams(base);
  params.delete("page");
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
  /** Lens and lamp sizes, such as "3 inch". */
  dimensions: string[];
  adapters: string[];
  price: { min: number; max: number };
}

const tally = <T extends string>(values: T[]) => {
  const counts = new Map<T, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts.entries()];
};

const numeric = (a: string, b: string) => a.localeCompare(b, "en", { numeric: true });
const isDimension = (size: string) => /\b(inch|lens)$/i.test(size);

interface FacetInput extends Pick<Facets, "categories" | "brands" | "adapters"> {
  sizes: string[];
  /** US dollars, any order. */
  prices: number[];
}

/** Sorts raw values into the groups the filter panel shows. */
export function arrangeFacets({ categories, brands, sizes, adapters, prices }: FacetInput): Facets {
  return {
    categories,
    brands,
    sockets: sizes.filter((size) => !isLength(size) && !isDimension(size)).sort((a, b) => Number(b.startsWith("H")) - Number(a.startsWith("H")) || numeric(a, b)),
    lengths: sizes.filter(isLength).sort(numeric),
    dimensions: sizes.filter(isDimension).sort(numeric),
    adapters: adapters.sort(numeric),
    price: { min: Math.floor(Math.min(...prices, Infinity)), max: Math.ceil(Math.max(...prices, 0)) },
  };
}

/** Only the filters that make sense for the products on the page. */
export function buildFacets(products: ProductSummary[]): Facets {
  return arrangeFacets({
    categories: tally(products.map((product) => product.category)).map(([value, count]) => ({
      value, label: categories.find((category) => category.slug === value)?.name ?? value, count,
    })),
    brands: tally(products.map((product) => product.brand)).map(([label, count]) => ({ value: brandKey(label), label, count })),
    sizes: [...new Set(products.flatMap((product) => product.sizes))],
    adapters: [...new Set(products.flatMap((product) => product.adapters))],
    prices: products.map((product) => product.price.usd),
  });
}
