"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { compareHref, compareList } from "@/lib/saved-lists";

export function RemoveFromCompare({ slug, name, others }: { slug: string; name: string; others: string[] }) {
  const router = useRouter();
  const remove = () => {
    compareList.remove(slug);
    router.replace(others.length > 0 ? compareHref(others) : "/compare", { scroll: false });
  };
  return (
    <button type="button" onClick={remove} aria-label={`Remove ${name}`} className="absolute right-1 top-1 z-10 grid size-11 place-items-center rounded-md bg-white/90 text-soft hover:text-fg">
      <X className="size-4.5" aria-hidden />
    </button>
  );
}
