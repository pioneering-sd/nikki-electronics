import type { CatalogueImage } from "./types";

export const IMAGE_SIZES = [600, 1600] as const;

/** Bytes per pixel seen when encoding product photos to WebP, rounded up. */
const BYTES_PER_PIXEL = { 600: 0.1, 1600: 0.07 };

export function estimateBytes(image: Pick<CatalogueImage, "width" | "height">): number {
  return IMAGE_SIZES.reduce((total, size) => {
    const scale = Math.min(1, size / Math.max(image.width, image.height));
    return total + image.width * scale * image.height * scale * BYTES_PER_PIXEL[size];
  }, 0);
}
