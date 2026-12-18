import { catalogueKeys } from "@/lib/supabase/keys";

/** Widths the importer stores. See scripts/catalogue/lib/images.ts. */
export type StoredWidth = 600 | 1600;

/** Files in public/products carry an extension. Uploaded photos do not, because each has two sizes. */
export const isStored = (path: string) => !/\.[a-z]+$/.test(path);

/** Turns a stored image path into a URL. */
export function getImageUrl(path: string, width: StoredWidth = 1600): string {
  return isStored(path) && catalogueKeys
    ? `${catalogueKeys.url}/storage/v1/object/public/product-images/${path}-${width}.webp`
    : `/products/${path}`;
}
