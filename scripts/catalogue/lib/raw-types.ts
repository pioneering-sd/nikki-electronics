/** The parts of Shopify's public storefront JSON that the importer reads. */
export interface RawImage {
  id: number;
  src: string;
  width: number;
  height: number;
  position: number;
  variant_ids: number[];
}

export interface RawVariant {
  id: number;
  title: string;
  sku: string | null;
  price: string;
  compare_at_price: string | null;
  available: boolean;
  grams: number;
  position: number;
  option1: string | null;
  option2: string | null;
  option3: string | null;
  featured_image: RawImage | null;
}

export interface RawProduct {
  id: number;
  title: string;
  handle: string;
  body_html: string | null;
  vendor: string;
  product_type: string;
  tags: string[];
  published_at: string;
  created_at: string;
  updated_at: string;
  options: { name: string; position: number; values: string[] }[];
  variants: RawVariant[];
  images: RawImage[];
}

export interface RawCollection {
  id: number;
  title: string;
  handle: string;
  products_count: number;
}
