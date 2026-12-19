"use client";

import { ProductCard } from "@/components/product/product-card";
import { ButtonLink } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useHydrated } from "@/lib/persistent-store";
import { wishlist } from "@/lib/saved-lists";
import { useSavedProducts } from "./use-saved-products";

export function WishlistPage() {
  const ready = useHydrated();
  const slugs = wishlist.useSlugs();
  const { products, failed } = useSavedProducts(slugs);

  if (failed) return <p role="alert" className="mt-8">Your saved parts did not load. Check your connection and reload the page.</p>;
  if (!ready || !products) return <div role="status" aria-label="Loading wishlist"><Skeleton className="mt-8 h-96" /></div>;
  if (products.length === 0) {
    return (
      <div className="mt-8 rounded-md border border-line bg-white px-6 py-14 md:px-12">
        <h2 className="heading text-2xl">Nothing saved yet.</h2>
        <p className="mt-3 max-w-md text-soft">Open a part and press Wishlist to keep it here.</p>
        <ButtonLink href="/products" variant="ink" className="mt-7">Shop all products</ButtonLink>
      </div>
    );
  }
  return (
    <ul className="mt-8 grid grid-cols-2 gap-x-px gap-y-6 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <li key={product.id} className="flex flex-col">
          <div className="flex-1"><ProductCard product={product} /></div>
          <button type="button" onClick={() => wishlist.remove(product.slug)} aria-label={`Remove ${product.name}`} className="link min-h-11 self-start px-1 text-sm text-soft hover:text-fg">Remove</button>
        </li>
      ))}
    </ul>
  );
}
