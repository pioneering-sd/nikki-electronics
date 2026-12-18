import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getProductBySlug } from "@/lib/data";

/**
 * Checks the slug above the loading boundary. Inside the page it would run
 * after the skeleton has started streaming, too late to send a 404 status.
 */
export default async function ProductLayout({ children, params }: { children: ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(await getProductBySlug(slug))) notFound();
  return children;
}
