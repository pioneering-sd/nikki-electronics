import type { Money } from "@/lib/currency/money";
import type { Facets, ListingFilters } from "@/lib/listing";

export type CategorySlug =
  | "led-headlights" | "fog-lights" | "led-auto-bulbs" | "projector-lenses" | "offroad-lights"
  | "wiper-blades" | "floor-mats" | "accessories";
/** The name shown to customers, "Diode" or "X-7SEVEN". Brands are rows in the database. */
export type Brand = string;

export interface Category {
  slug: CategorySlug;
  name: string;
  /** Singular label for placeholders and cards. */
  singular: string;
  description: string;
}

/** Anything that has a /collections/[slug] page: categories, subcategories, edits. */
export interface Collection {
  slug: string;
  name: string;
  description: string;
  category?: CategorySlug;
  parent?: { slug: string; name: string };
}

export interface ProductImage {
  /** Storage path, resolved with getImageUrl(). */
  path: string;
  alt: string;
  width: number;
  height: number;
  /** How the image sits in its well. Cut-outs use contain, full-bleed photos use cover. */
  fit: "contain" | "cover";
}

export interface ProductOption {
  name: string;
  control: "chips" | "select" | "swatch";
  values: string[];
  /** Swatch colors, keyed by value. */
  swatches?: Record<string, string>;
  help?: "adapter-chart";
}

export interface ProductVariant {
  id: string;
  /** Empty when the supplier gives none. Never invented. */
  sku: string;
  options: Record<string, string>;
  price: Money;
  inStock: boolean;
  /** Such as "Ships in 2 weeks". */
  leadTimeNote?: string;
}

export interface Spec {
  label: string;
  value: string;
}

export interface ProductFeature {
  title: string;
  body: string;
  image?: ProductImage;
}

/** What a card, a cart line or a listing filter needs. Cheap to send to the client. */
export interface ProductSummary {
  id: string;
  slug: string;
  name: string;
  brand: Brand;
  sku: string;
  category: CategorySlug;
  categoryName: string;
  subcategory: string;
  /** One line of key facts, such as "140W per pair, 6000K". */
  keySpecs: string;
  image: ProductImage | null;
  price: Money;
  hasPriceRange: boolean;
  /** Sockets or blade lengths, used by the size filter. */
  sizes: string[];
  /** The sizes that can be bought now, so "in stock" respects a chosen size. */
  sizesInStock: string[];
  adapters: string[];
  inStock: boolean;
  isBestSeller: boolean;
  createdAt: string;
}

export interface Product extends ProductSummary {
  description: string;
  /** Extra facts from the supplier, one per line. */
  notes?: string[];
  images: ProductImage[];
  options: ProductOption[];
  variants: ProductVariant[];
  specs: Spec[];
  inTheBox: string[];
  fitment: string[];
  warranty: string;
  features: ProductFeature[];
}

/** A page of a listing. Prices in `filters` are whole US dollars. */
export interface ListingQuery {
  /** Category, subcategory or edit, such as "best-sellers". */
  collection?: string;
  search?: string;
  filters: ListingFilters;
  page: number;
}

export interface ListingResult {
  products: ProductSummary[];
  /** Products matching the filters, over all pages. */
  total: number;
  pageCount: number;
  /** Filter choices for the whole collection or search, before filters apply. */
  facets: Facets;
}
