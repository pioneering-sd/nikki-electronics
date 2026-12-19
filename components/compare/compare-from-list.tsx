"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useHydrated } from "@/lib/persistent-store";
import { compareHref, compareList } from "@/lib/saved-lists";

/** /compare without a list in the address: moves to the visitor's own list if there is one. */
export function CompareFromList() {
  const router = useRouter();
  const ready = useHydrated();
  const slugs = compareList.useSlugs();
  const href = slugs.length > 0 ? compareHref(slugs) : null;

  useEffect(() => {
    if (href) router.replace(href);
  }, [href, router]);

  if (!ready || href) return <Skeleton className="mt-8 h-96" />;
  return (
    <div className="mt-8 rounded-md border border-line bg-white px-6 py-14 md:px-12">
      <h2 className="heading text-2xl">Nothing to compare yet.</h2>
      <p className="mt-3 max-w-md text-soft">Open a part and press Compare. You can add up to four, then share the page with its link.</p>
      <ButtonLink href="/products" variant="ink" className="mt-7">Shop all products</ButtonLink>
    </div>
  );
}
