"use client";

import { useEffect, useState } from "react";
import type { ProductSummary } from "@/lib/data/types";

/** Current details for saved slugs, in the same order. Null while loading the first time. */
export function useSavedProducts(slugs: string[]) {
  const [known, setKnown] = useState<Record<string, ProductSummary | null>>({});
  const [failed, setFailed] = useState(false);
  const missing = slugs.filter((slug) => !(slug in known)).join(",");

  useEffect(() => {
    if (!missing) return;
    const abort = new AbortController();
    fetch(`/api/products?slugs=${missing}`, { signal: abort.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then(({ products }: { products: ProductSummary[] }) => {
        const found = new Map(products.map((product) => [product.slug, product]));
        setKnown((current) => ({ ...current, ...Object.fromEntries(missing.split(",").map((slug) => [slug, found.get(slug) ?? null])) }));
        setFailed(false);
      })
      .catch(() => !abort.signal.aborted && setFailed(true));
    return () => abort.abort();
  }, [missing]);

  return {
    failed: failed && missing !== "",
    products: missing ? null : slugs.map((slug) => known[slug]).filter((product): product is ProductSummary => Boolean(product)),
  };
}
