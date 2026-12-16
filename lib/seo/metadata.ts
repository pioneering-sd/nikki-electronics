import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  /** Set on routes that have their own opengraph-image file. */
  ownImage?: boolean;
  /** Skips the "| Diode" suffix. */
  absoluteTitle?: boolean;
}

const defaultImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${siteConfig.brandName}, automotive lighting and accessories`,
  type: "image/jpeg",
};

/** Title, description, canonical, Open Graph and Twitter tags for one route. */
export function pageMetadata({ title, description, path, ownImage = false, absoluteTitle = false }: PageMetadataInput): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${siteConfig.brandName}`;
  const images = ownImage ? {} : { images: [defaultImage] };
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: siteConfig.brandName, locale: "en_US", title: fullTitle, description, url: path, ...images },
    twitter: { card: "summary_large_image", title: fullTitle, description, ...images },
  };
}
