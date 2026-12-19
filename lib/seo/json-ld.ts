import { siteConfig } from "@/config/site";
import { getImageUrl } from "@/lib/data/images";
import type { Product } from "@/lib/data/types";
import { summarize } from "@/lib/reviews";
import { absoluteUrl } from "./site-url";

export function organizationJsonLd() {
  const sameAs = Object.values(siteConfig.socials).filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.brandName,
    legalName: siteConfig.companyName,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/icon-512.png"),
    description: siteConfig.description,
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function breadcrumbJsonLd(trail: { name: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.href),
    })),
  };
}

/** Prices are the base US dollar ones the server renders, never a converted price. */
export function productJsonLd(product: Product, ratings: Record<number, number> = {}) {
  const { count, average } = summarize(ratings);
  const prices = product.variants.map((variant) => variant.price.usd);
  const url = absoluteUrl(`/products/${product.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    ...(product.sku && { sku: product.sku }),
    brand: { "@type": "Brand", name: product.brand },
    category: product.categoryName,
    image: product.images.length > 0
      ? product.images.map((image) => absoluteUrl(getImageUrl(image.path)))
      : [absoluteUrl(`/products/${product.slug}/opengraph-image`)],
    ...(count > 0 && { aggregateRating: { "@type": "AggregateRating", ratingValue: average.toFixed(1), reviewCount: count } }),
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: Math.min(...prices).toFixed(2),
      highPrice: Math.max(...prices).toFixed(2),
      offerCount: product.variants.length,
      availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url,
    },
  };
}

export function articleJsonLd({ title, description, path, updated }: { title: string; description: string; path: string; updated: string }) {
  const publisher = { "@type": "Organization", name: siteConfig.brandName, logo: { "@type": "ImageObject", url: absoluteUrl("/icon-512.png") } };
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    datePublished: updated,
    dateModified: updated,
    image: absoluteUrl(`${path}/opengraph-image`),
    mainEntityOfPage: absoluteUrl(path),
    author: publisher,
    publisher,
  };
}

export function faqJsonLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
  };
}
