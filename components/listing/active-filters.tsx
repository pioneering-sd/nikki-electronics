"use client";

import { X } from "lucide-react";
import { Price } from "@/components/currency/price";
import { usd } from "@/lib/currency/money";
import type { Facets, ListingFilters, ListKey } from "@/lib/listing";

interface ActiveFiltersProps {
  facets: Facets;
  filters: ListingFilters;
  onToggle: (key: ListKey, value: string) => void;
  onChange: (patch: Partial<ListingFilters>) => void;
  onClear: () => void;
}

const chip = "inline-flex h-9 items-center gap-1.5 rounded-md border border-line-strong bg-white pl-3 pr-2 text-sm transition-colors hover:border-ink";

export function ActiveFilters({ facets, filters, onToggle, onChange, onClear }: ActiveFiltersProps) {
  const name = (key: ListKey, value: string) => {
    if (key === "category") return facets.categories.find((entry) => entry.value === value)?.label ?? value;
    if (key === "brand") return facets.brands.find((entry) => entry.value === value)?.label ?? value;
    if (key === "adapter") return `Adapter ${value}`;
    return facets.lengths.includes(`${value}"`) ? `${value}"` : value;
  };
  const lists = (["category", "size", "adapter", "brand"] as const).flatMap((key) => filters[key].map((value) => ({ key, value })));

  return (
    <div className="flex flex-wrap items-center gap-2 pb-6">
      {lists.map(({ key, value }) => (
        <button key={`${key}-${value}`} type="button" className={chip} onClick={() => onToggle(key, value)} aria-label={`Remove filter ${name(key, value)}`}>
          {name(key, value)} <X className="size-3.5 text-soft" aria-hidden />
        </button>
      ))}
      {(filters.min !== null || filters.max !== null) && (
        <button type="button" className={chip} onClick={() => onChange({ min: null, max: null })} aria-label="Remove price filter">
          <span>
            <Price price={usd(filters.min ?? facets.price.min)} whole /> to <Price price={usd(filters.max ?? facets.price.max)} whole />
          </span>
          <X className="size-3.5 text-soft" aria-hidden />
        </button>
      )}
      {filters.inStock && (
        <button type="button" className={chip} onClick={() => onChange({ inStock: false })} aria-label="Remove filter in stock only">
          In stock <X className="size-3.5 text-soft" aria-hidden />
        </button>
      )}
      <button type="button" onClick={onClear} className="link h-9 px-2 text-sm">Clear all</button>
    </div>
  );
}
