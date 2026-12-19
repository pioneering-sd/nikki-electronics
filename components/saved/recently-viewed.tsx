"use client";

import { useEffect } from "react";
import { ProductGrid } from "@/components/product/product-card";
import { recentlyViewed } from "@/lib/saved-lists";
import { useSavedProducts } from "./use-saved-products";

const SHOWN = 4;

/** Sits last on the page, so it can appear late without moving anything above it. */
export function RecentlyViewed({ slug }: { slug: string }) {
  const others = recentlyViewed.useSlugs().filter((entry) => entry !== slug).slice(0, SHOWN);
  const { products } = useSavedProducts(others);

  useEffect(() => recentlyViewed.add(slug), [slug]);

  if (!products || products.length === 0) return null;
  return (
    <section className="container-site border-t border-line py-16 md:py-24">
      <h2 className="heading mb-8 text-2xl md:text-[1.75rem]">Recently viewed</h2>
      <ProductGrid products={products} className="md:grid-cols-4" />
    </section>
  );
}
