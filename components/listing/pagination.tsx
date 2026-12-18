"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const cell = "grid h-11 min-w-11 place-items-center rounded-md border px-3 text-[0.9375rem] tabular-nums transition-colors";

/** First, last, and the pages around the current one. A gap becomes null. */
function pageNumbers(page: number, pageCount: number): (number | null)[] {
  const shown = [...new Set([1, page - 1, page, page + 1, pageCount])].filter((number) => number >= 1 && number <= pageCount);
  return shown.flatMap((number, index) => (index > 0 && number - shown[index - 1] > 1 ? [null, number] : [number]));
}

export function Pagination({ page, pageCount }: { page: number; pageCount: number }) {
  const searchParams = useSearchParams();
  if (pageCount < 2) return null;

  const hrefFor = (number: number) => {
    const params = new URLSearchParams(searchParams);
    if (number === 1) params.delete("page");
    else params.set("page", String(number));
    return `?${params.toString().replace(/%2C/g, ",")}`;
  };
  const arrow = (number: number, label: string, Icon: typeof ChevronLeft) =>
    number >= 1 && number <= pageCount && (
      <Link href={hrefFor(number)} aria-label={label} className={cn(cell, "border-line-strong bg-white hover:border-ink")}>
        <Icon className="size-5" aria-hidden />
      </Link>
    );

  return (
    <nav aria-label="Pages" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {arrow(page - 1, "Previous page", ChevronLeft)}
      {pageNumbers(page, pageCount).map((number, index) =>
        number === null ? <span key={`gap-${index}`} aria-hidden className="px-1 text-soft">…</span> : (
          <Link
            key={number}
            href={hrefFor(number)}
            aria-label={`Page ${number}`}
            aria-current={number === page ? "page" : undefined}
            className={cn(cell, number === page ? "border-ink bg-ink text-white" : "border-line-strong bg-white hover:border-ink")}
          >
            {number}
          </Link>
        ))}
      {arrow(page + 1, "Next page", ChevronRight)}
    </nav>
  );
}
