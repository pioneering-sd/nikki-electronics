import { usd } from "@/lib/currency/money";
import { arrangeFacets, PAGE_SIZE, sizeValues } from "@/lib/listing";
import { createCatalogueClient } from "@/lib/supabase/server";
import { edits } from "../mock/categories";
import type {
  Category, CategorySlug, Collection, ListingQuery, ListingResult, Product, ProductSummary,
} from "../types";
import type { CategoryRow, DetailRow, FacetsRow, SearchRow } from "./rows";

/** The live catalogue. Same functions as ../mock/source.ts. */
const BEST_SELLERS = "best-sellers";
const MAX_PAGE_SIZE = 100;

interface SearchArgs {
  q?: string;
  category?: string;
  top_categories?: string[];
  brand?: string[];
  size?: string[];
  adapter?: string[];
  min_price?: number;
  max_price?: number;
  in_stock?: boolean;
  best_sellers?: boolean;
  sort?: string;
  page?: number;
  page_size?: number;
}

/** Typed searches are too varied to be worth caching. Everything else is kept for an hour. */
async function call<T>(name: string, args: object, cached = true): Promise<T> {
  const { data, error } = await createCatalogueClient({ cached })!.rpc(name, args);
  if (error) throw new Error(`Catalogue ${name} failed: ${error.message}`);
  return data as T;
}

const scopeOf = (collection?: string): SearchArgs =>
  collection === undefined ? {} : collection === BEST_SELLERS ? { best_sellers: true } : { category: collection };

const dollars = (minor: number) => usd(minor / 100);

type SummaryRow = Omit<SearchRow, `image_${string}` | "total_count">;

function toSummary(row: SummaryRow, image: ProductSummary["image"]): ProductSummary {
  return {
    id: row.id,
    slug: row.slug,
    name: row.title,
    brand: row.brand_name,
    sku: "",
    category: row.parent_slug ?? (row.category_slug as CategorySlug),
    categoryName: row.parent_name ?? row.category_name,
    subcategory: row.parent_slug ? row.category_slug : "",
    keySpecs: row.key_specs,
    image,
    price: dollars(row.base_price_usd_minor),
    hasPriceRange: row.max_price_usd_minor > row.base_price_usd_minor,
    sizes: row.sizes,
    sizesInStock: row.sizes_in_stock,
    adapters: row.adapters,
    inStock: row.availability !== "out_of_stock",
    isBestSeller: row.is_best_seller,
    createdAt: row.created_at,
  };
}

const fromSearch = (row: SearchRow) =>
  toSummary(row, row.image_path === null ? null : {
    path: row.image_path, alt: row.image_alt, width: row.image_width, height: row.image_height, fit: row.image_fit,
  });

const search = (args: SearchArgs) => call<SearchRow[]>("search_products", args, !args.q);

/** Every match, over as many requests as it takes. */
async function searchAll(args: SearchArgs): Promise<ProductSummary[]> {
  const first = await search({ ...args, page: 1, page_size: MAX_PAGE_SIZE });
  const pages = Math.ceil((first[0]?.total_count ?? 0) / MAX_PAGE_SIZE);
  const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, index) =>
    search({ ...args, page: index + 2, page_size: MAX_PAGE_SIZE })));
  return [first, ...rest].flat().map(fromSearch);
}

async function readCategories(): Promise<CategoryRow[]> {
  const { data, error } = await createCatalogueClient({ cached: true })!
    .from("categories").select("id,parent_id,slug,name,singular_name,description").order("sort_order").returns<CategoryRow[]>();
  if (error) throw new Error(`Catalogue categories failed: ${error.message}`);
  return data;
}

export async function getCategories(): Promise<Category[]> {
  return (await readCategories()).filter((row) => row.parent_id === null).map((row) => ({
    slug: row.slug as CategorySlug, name: row.name, singular: row.singular_name ?? row.name, description: row.description,
  }));
}

export async function getCollections(): Promise<Collection[]> {
  const rows = await readCategories();
  const byId = new Map(rows.map((row) => [row.id, row]));
  const collections = rows.map((row): Collection => {
    const parent = row.parent_id ? byId.get(row.parent_id) : undefined;
    return {
      slug: row.slug, name: row.name, description: row.description, category: (parent ?? row).slug as CategorySlug,
      ...(parent && { parent: { slug: parent.slug, name: parent.name } }),
    };
  });
  return [...collections, ...edits];
}

export async function getCollectionBySlug(slug: string): Promise<Collection | null> {
  return (await getCollections()).find((collection) => collection.slug === slug) ?? null;
}

export async function getSubcollections(categorySlug: string): Promise<Collection[]> {
  return (await getCollections()).filter((collection) => collection.parent?.slug === categorySlug);
}

export async function getProducts(collectionSlug?: string): Promise<ProductSummary[]> {
  return searchAll(scopeOf(collectionSlug));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const row = await call<DetailRow | null>("product_detail", { product_slug: slug });
  if (!row) return null;
  return {
    ...toSummary(row, row.images[0] ?? null),
    sku: row.variants.length === 1 ? (row.variants[0].sku ?? "") : "",
    description: row.short_description,
    notes: row.description_md.split("\n").map((line) => line.replace(/^- /, "").trim()).filter(Boolean),
    images: row.images,
    options: row.options.map((option) => ({ ...option, ...(option.name === "Adapter" && { help: "adapter-chart" as const }) })),
    variants: row.variants.map((variant) => ({
      id: variant.id,
      sku: variant.sku ?? "",
      options: variant.options,
      price: { ...dollars(variant.price_usd_minor), ...(Object.keys(variant.country_prices).length > 0 && { fixed: variant.country_prices }) },
      inStock: variant.available,
      ...(variant.lead_time_note && { leadTimeNote: variant.lead_time_note }),
    })),
    specs: [{ label: "Brand", value: row.brand_name }, ...row.specs.map(({ label, value }) => ({ label, value }))],
    inTheBox: row.box_contents,
    fitment: row.fitment,
    warranty: row.warranty,
    features: row.features,
  };
}

export async function getBestSellers(limit = 8): Promise<ProductSummary[]> {
  return (await search({ best_sellers: true, page_size: limit })).map(fromSearch);
}

/** Same subcategory first, then the rest of the category. Products in stock come first in both. */
export async function getRelatedProducts(product: Product, limit = 4): Promise<ProductSummary[]> {
  const scopes = [...new Set([product.subcategory, product.category])].filter(Boolean);
  const groups = await Promise.all(scopes.map((category) => search({ category, page_size: limit + 1 })));
  const unique = new Map(groups.flat().filter((row) => row.slug !== product.slug).map((row) => [row.id, row]));
  return [...unique.values()].slice(0, limit).map(fromSearch);
}

export async function listProducts({ collection, search: text, filters, page }: ListingQuery): Promise<ListingResult> {
  const scope = { ...scopeOf(collection), ...(text && { q: text }) };
  const some = (values: string[]) => (values.length > 0 ? values : undefined);
  const [rows, facets] = await Promise.all([
    search({
      ...scope,
      top_categories: some(filters.category),
      brand: some(filters.brand),
      size: some(filters.size.flatMap(sizeValues)),
      adapter: some(filters.adapter),
      min_price: filters.min === null ? undefined : Math.round(filters.min * 100),
      max_price: filters.max === null ? undefined : Math.round(filters.max * 100),
      in_stock: filters.inStock,
      sort: filters.sort,
      page,
      page_size: PAGE_SIZE,
    }),
    call<FacetsRow>("product_facets", scope, !text),
  ]);
  const total = rows[0]?.total_count ?? 0;
  return {
    products: rows.map(fromSearch),
    total,
    pageCount: Math.ceil(total / PAGE_SIZE),
    facets: arrangeFacets({
      categories: facets.categories.map(({ slug, name, count }) => ({ value: slug, label: name, count })),
      brands: facets.brands.map(({ slug, name, count }) => ({ value: slug, label: name, count })),
      sizes: facets.sizes.map(({ value }) => value),
      adapters: facets.adapters.map(({ value }) => value),
      prices: facets.total > 0 ? [(facets.min_price ?? 0) / 100, (facets.max_price ?? 0) / 100] : [],
    }),
  };
}

const RANGE_ROWS = 5;

/** Five bulbs in stock, spread evenly from the lowest price to the highest. */
export async function getRangeTable(category: Product["category"]) {
  const rows = await search({ category, in_stock: true, sort: "price-asc", page_size: MAX_PAGE_SIZE });
  const count = Math.min(RANGE_ROWS, rows.length);
  const picked = Array.from({ length: count }, (_, index) => rows[count === 1 ? 0 : Math.round((index * (rows.length - 1)) / (count - 1))]);
  const products = await Promise.all(picked.map((row) => getProductBySlug(row.slug)));
  const spec = (product: Product, label: string) => product.specs.find((entry) => entry.label === label)?.value ?? "";
  return products.filter((product) => product !== null).map((product) => ({
    slug: product.slug,
    name: product.name.replace(/ LED Headlight Bulb/, "").replace(/, \d+W$/, ""),
    power: /\d+\s?W/.exec(spec(product, "Power"))?.[0] ?? "",
    voltage: spec(product, "Voltage"),
    sockets: product.sizes,
    price: product.price,
    inStock: product.inStock,
  }));
}

export async function searchProducts(query: string): Promise<ProductSummary[]> {
  return query.trim() ? searchAll({ q: query }) : [];
}
