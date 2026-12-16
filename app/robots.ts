import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo/site-url";

/**
 * Crawling is always allowed. Keeping previews out of search is the job of the
 * robots meta tag (NEXT_PUBLIC_ALLOW_INDEXING). A Disallow here would stop some
 * link preview crawlers from reading the Open Graph tags.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: absoluteUrl("/sitemap.xml") };
}
