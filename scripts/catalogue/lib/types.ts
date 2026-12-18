/** One record per product in data/catalogue.normalised.json. Also what catalogue:csv produces. */
export interface CatalogueVariant {
  sourceVariantId: string;
  /** Null when the source has none. Never invented. */
  sku: string | null;
  options: Record<string, string>;
  priceUsdMinor: number;
  compareAtUsdMinor: number | null;
  available: boolean;
  leadTimeNote: string | null;
  weightGrams: number | null;
  position: number;
}

export interface CatalogueImage {
  /** Remote URL, or a path on disk for files supplied by the client. */
  source: string;
  width: number;
  height: number;
  alt: string;
  position: number;
  kind: "gallery" | "description";
  /** False keeps the picture out of the import. The reason is in data/excluded-images.json. */
  isPublished: boolean;
  sourceVariantIds: string[];
  /** Cut-outs use contain (the default), full-bleed photos use cover. */
  fit?: "contain" | "cover";
}

export interface CatalogueOption {
  name: string;
  values: string[];
  control?: "chips" | "select" | "swatch";
  swatches?: Record<string, string>;
}

export interface CatalogueFeature {
  title: string;
  body: string;
  /** The `source` of one of the product's images. */
  image?: string;
}

export interface CatalogueSpec {
  label: string;
  value: string;
  group: string;
}

export interface Removal {
  reason: string;
  text: string;
}

export interface CatalogueProduct {
  source: "x7_import" | "manual" | "seed_dummy";
  sourceProductId: string;
  sourceHandle: string | null;
  sourceUrl: string | null;
  brand: string;
  slug: string;
  title: string;
  sourceTitle: string | null;
  shortDescription: string;
  descriptionMd: string;
  primaryCategory: string | null;
  categories: string[];
  options: CatalogueOption[];
  variants: CatalogueVariant[];
  images: CatalogueImage[];
  specs: CatalogueSpec[];
  boxContents: string[];
  isPublished: boolean;
  /** Left out by sources that do not carry them, which keeps what the database has. */
  isBestSeller?: boolean;
  keySpecs?: string;
  fitment?: string[];
  features?: CatalogueFeature[];
  /** Set by catalogue:csv when the image column is empty: keep the current photos. */
  keepImages?: boolean;
  /** For the review report only. */
  removed: Removal[];
  flags: string[];
}
