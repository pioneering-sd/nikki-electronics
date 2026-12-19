import { findGuide, guides } from "@/lib/guides";
import { ogContentType, ogSize, renderOgImage } from "@/lib/seo/og-image";

export const alt = "Guide preview";
export const size = ogSize;
export const contentType = ogContentType;

export const generateStaticParams = () => guides.map(({ slug }) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const guide = findGuide((await params).slug);
  return guide ? renderOgImage({ title: guide.title, kicker: "Guide" }) : new Response("Not found", { status: 404 });
}
