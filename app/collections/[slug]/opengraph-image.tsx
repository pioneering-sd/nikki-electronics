import { getCollectionBySlug, getCollections, getProducts } from "@/lib/data";
import { ogContentType, ogSize, renderOgImage } from "@/lib/seo/og-image";

export const alt = "Collection preview";
export const size = ogSize;
export const contentType = ogContentType;

export async function generateStaticParams() {
  return (await getCollections()).map(({ slug }) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [collection, products] = await Promise.all([getCollectionBySlug(slug), getProducts(slug)]);
  if (!collection) return new Response("Not found", { status: 404 });
  return renderOgImage({
    title: collection.name,
    kicker: collection.description,
    image: products.find((product) => product.image)?.image,
  });
}
