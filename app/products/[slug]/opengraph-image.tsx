import { getProductBySlug } from "@/lib/data";
import { ogContentType, ogSize, renderOgImage } from "@/lib/seo/og-image";

export const alt = "Product preview";
export const size = ogSize;
export const contentType = ogContentType;

export const revalidate = 3600;

/** Drawn on the first request, then kept. Drawing 200 at build time would slow every deploy. */
export function generateStaticParams() {
  return [];
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const product = await getProductBySlug((await params).slug);
  if (!product) return new Response("Not found", { status: 404 });
  return renderOgImage({
    title: product.name,
    kicker: product.keySpecs,
    image: product.image,
  });
}
