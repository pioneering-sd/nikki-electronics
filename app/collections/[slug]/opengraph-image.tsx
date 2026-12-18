import { getCollectionBySlug, listProducts } from "@/lib/data";
import { emptyFilters } from "@/lib/listing";
import { ogContentType, ogSize, renderOgImage } from "@/lib/seo/og-image";

export const alt = "Collection preview";
export const size = ogSize;
export const contentType = ogContentType;

export const revalidate = 3600;

/** Drawn on the first request, then kept. Drawing 200 at build time would slow every deploy. */
export function generateStaticParams() {
  return [];
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [collection, { products }] = await Promise.all([
    getCollectionBySlug(slug), listProducts({ collection: slug, filters: emptyFilters, page: 1 }),
  ]);
  if (!collection) return new Response("Not found", { status: 404 });
  return renderOgImage({
    title: collection.name,
    kicker: collection.description,
    image: products.find((product) => product.image)?.image,
  });
}
