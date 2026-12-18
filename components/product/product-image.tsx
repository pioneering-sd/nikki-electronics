"use client";

import Image, { type ImageProps } from "next/image";
import { getImageUrl, isStored } from "@/lib/data/images";

/** Uploaded photos already exist as 600 and 1600 pixel WebP, so they skip the image optimizer. */
export function ProductImage({ path, alt, ...props }: Omit<ImageProps, "src" | "loader"> & { path: string }) {
  if (!isStored(path)) return <Image src={getImageUrl(path)} alt={alt} {...props} />;
  return <Image src={getImageUrl(path)} loader={({ width }) => getImageUrl(path, width <= 640 ? 600 : 1600)} alt={alt} {...props} />;
}
