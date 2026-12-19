"use client";

import { Heart, Scale } from "lucide-react";
import Link from "next/link";
import { toast } from "@/components/ui/toast";
import { MAX_COMPARE } from "@/lib/limits";
import { compareHref, compareList, wishlist } from "@/lib/saved-lists";
import { cn } from "@/lib/utils";
import { ShareButton } from "./share-button";

export const actionClass = "inline-flex min-h-11 items-center gap-2 rounded-md px-2.5 text-[0.9375rem] transition-colors hover:bg-fg/5";

export function ProductActions({ slug, name }: { slug: string; name: string }) {
  const saved = wishlist.useSlugs().includes(slug);
  const compared = compareList.useSlugs();
  const inCompare = compared.includes(slug);

  const toggleCompare = () => {
    if (inCompare) return compareList.remove(slug);
    if (compared.length >= MAX_COMPARE) return toast(`You can compare ${MAX_COMPARE} products. Remove one first.`);
    compareList.add(slug);
  };

  return (
    <div className="-ml-2.5 mt-4 flex flex-wrap items-center gap-x-1">
      <button type="button" aria-pressed={saved} onClick={() => (saved ? wishlist.remove(slug) : wishlist.add(slug))} className={actionClass}>
        <Heart className={cn("size-4.5", saved && "fill-current")} aria-hidden /> {saved ? "In wishlist" : "Wishlist"}
      </button>
      <button type="button" aria-pressed={inCompare} onClick={toggleCompare} className={actionClass}>
        <Scale className="size-4.5" aria-hidden /> {inCompare ? "In compare" : "Compare"}
      </button>
      <ShareButton name={name} />
      {compared.length > 0 && <Link href={compareHref(compared)} className="link inline-flex min-h-11 items-center px-2.5 text-[0.9375rem]">View compare ({compared.length})</Link>}
    </div>
  );
}
