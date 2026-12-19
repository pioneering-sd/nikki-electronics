"use client";

import { usePathname } from "next/navigation";

const style = "sr-only z-60 bg-gold px-4 py-3 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4";

export function SkipLinks() {
  const onProduct = /^\/products\/./.test(usePathname());
  return (
    <>
      <a href="#main" className={style}>Skip to content</a>
      {onProduct && <a href="#product-information" className={style}>Skip to product information</a>}
    </>
  );
}
