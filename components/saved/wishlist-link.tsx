"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { wishlist } from "@/lib/saved-lists";

export function WishlistLink() {
  const count = wishlist.useSlugs().length;
  return (
    <Link href="/wishlist" aria-label={count > 0 ? `Wishlist, ${count} saved` : "Wishlist"} className="relative hidden size-11 place-items-center rounded-md transition-colors hover:bg-steel sm:grid">
      <Heart className="size-5.5" strokeWidth={1.6} aria-hidden />
      {count > 0 && <span aria-hidden className="absolute right-2 top-2 size-2 rounded-full bg-gold" />}
    </Link>
  );
}
