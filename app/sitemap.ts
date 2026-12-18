import type { MetadataRoute } from "next";
import { getCollections, getProducts } from "@/lib/data";
import { absoluteUrl } from "@/lib/seo/site-url";

const pages = ["/", "/products", "/about", "/dealers", "/contact", "/faq", "/shipping", "/refunds", "/privacy", "/terms"];

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [collections, products] = await Promise.all([getCollections(), getProducts()]);
  return [
    ...pages.map((path) => ({ url: absoluteUrl(path) })),
    ...collections.map(({ slug }) => ({ url: absoluteUrl(`/collections/${slug}`) })),
    ...products.map(({ slug, createdAt }) => ({ url: absoluteUrl(`/products/${slug}`), lastModified: createdAt })),
  ];
}
