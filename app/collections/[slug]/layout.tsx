import { notFound } from "next/navigation";
import { getCollectionBySlug } from "@/lib/data";

/**
 * Checks the slug above the loading boundary. Inside the page it would run
 * after the skeleton has started streaming, too late to send a 404 status.
 */
export default async function CollectionLayout({ children, params }: LayoutProps<"/collections/[slug]">) {
  const { slug } = await params;
  if (!(await getCollectionBySlug(slug))) notFound();
  return children;
}
