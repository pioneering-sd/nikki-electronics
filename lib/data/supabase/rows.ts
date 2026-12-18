import type { CategorySlug, ProductFeature, ProductOption } from "../types";

/** What the database functions in supabase/migrations return. Prices are US cents. */
export interface SearchRow {
  id: string;
  slug: string;
  title: string;
  key_specs: string;
  brand_name: string;
  category_slug: string;
  category_name: string;
  parent_slug: CategorySlug | null;
  parent_name: string | null;
  base_price_usd_minor: number;
  max_price_usd_minor: number;
  availability: "in_stock" | "partial" | "out_of_stock";
  sizes: string[];
  sizes_in_stock: string[];
  adapters: string[];
  is_best_seller: boolean;
  created_at: string;
  image_path: string | null;
  image_alt: string;
  image_width: number;
  image_height: number;
  image_fit: "contain" | "cover";
  total_count: number;
}

interface ImageRow {
  path: string;
  alt: string;
  width: number;
  height: number;
  fit: "contain" | "cover";
}

export interface DetailRow extends Omit<SearchRow, `image_${string}` | "total_count"> {
  short_description: string;
  description_md: string;
  warranty: string;
  fitment: string[];
  features: ProductFeature[];
  options: { name: string; values: string[]; control: ProductOption["control"]; swatches: Record<string, string> }[];
  variants: {
    id: string;
    sku: string | null;
    options: Record<string, string>;
    price_usd_minor: number;
    available: boolean;
    lead_time_note: string | null;
    country_prices: Record<string, number>;
  }[];
  images: ImageRow[];
  specs: { label: string; value: string }[];
  box_contents: string[];
}

export interface FacetsRow {
  total: number;
  min_price: number | null;
  max_price: number | null;
  brands: { slug: string; name: string; count: number }[];
  sizes: { value: string; count: number }[];
  adapters: { value: string; count: number }[];
  categories: { slug: CategorySlug; name: string; count: number }[];
}

export interface CategoryRow {
  id: string;
  parent_id: string | null;
  slug: string;
  name: string;
  singular_name: string | null;
  description: string;
}
