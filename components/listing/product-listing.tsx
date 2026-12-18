"use client";

import { SlidersHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { ProductGrid } from "@/components/product/product-card";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog, DialogTrigger, SheetContent } from "@/components/ui/dialog";
import { Select } from "@/components/ui/field";
import type { ListingResult } from "@/lib/data/types";
import {
  countActive, emptyFilters, sortOptions, writeFilters,
  type ListingFilters, type ListKey, type SortKey,
} from "@/lib/listing";
import { cn } from "@/lib/utils";
import { ActiveFilters } from "./active-filters";
import { FilterPanel } from "./filter-panel";
import { Pagination } from "./pagination";

interface ProductListingProps {
  result: ListingResult;
  filters: ListingFilters;
  page: number;
}

/** Filters live in the URL, so every view can be shared. The server does the filtering. */
export function ProductListing({ result, filters: applied, page }: ProductListingProps) {
  const router = useRouter();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  // A ticked box shows at once, while the matching products load.
  const [filters, setFilters] = useOptimistic(applied);
  const { products, total, pageCount, facets } = result;
  const active = countActive(filters);

  const commit = (next: ListingFilters) => {
    const query = writeFilters(next, new URLSearchParams(window.location.search));
    startTransition(() => {
      setFilters(next);
      router.replace(query ? `?${query}` : window.location.pathname, { scroll: false });
    });
  };
  const onChange = (patch: Partial<ListingFilters>) => commit({ ...filters, ...patch });
  const onToggle = (key: ListKey, value: string) => {
    const current = filters[key];
    onChange({ [key]: current.includes(value) ? current.filter((entry) => entry !== value) : [...current, value] });
  };
  const onClear = () => commit({ ...emptyFilters, sort: filters.sort });

  const countLabel = `${total} ${total === 1 ? "product" : "products"}`;
  const panel = <FilterPanel facets={facets} filters={filters} onToggle={onToggle} onChange={onChange} />;

  return (
    <div className="grid gap-x-10 lg:grid-cols-[15rem_1fr] xl:gap-x-14">
      <aside aria-label="Filters" className="hidden lg:block">
        {panel}
      </aside>
      <section aria-label="Products" className="min-w-0">
        <h2 className="sr-only">Products</h2>
        <div className="flex items-center justify-between gap-4 pb-6">
          <Dialog open={sheetOpen} onOpenChange={setSheetOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="h-12 lg:hidden">
                <SlidersHorizontal className="size-4" aria-hidden /> Filter{active > 0 && ` (${active})`}
              </Button>
            </DialogTrigger>
            <SheetContent
              side="right"
              title="Filter"
              footer={
                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline" onClick={onClear} disabled={active === 0}>Clear all</Button>
                  <Button onClick={() => setSheetOpen(false)}>Show {countLabel}</Button>
                </div>
              }
            >
              <div className="p-5">{panel}</div>
            </SheetContent>
          </Dialog>
          <p role="status" className="hidden text-soft tabular-nums sm:block">{countLabel}</p>
          <label className="flex items-center gap-3">
            <span className="hidden whitespace-nowrap text-sm text-soft md:block">Sort by</span>
            <Select aria-label="Sort by" value={filters.sort} onChange={(event) => onChange({ sort: event.target.value as SortKey })} className="w-44 bg-white text-[0.9375rem] sm:w-52">
              {sortOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </Select>
          </label>
        </div>
        <p className="-mt-2 pb-4 text-[0.9375rem] text-soft tabular-nums sm:hidden">{countLabel}</p>
        {active > 0 && <ActiveFilters facets={facets} filters={filters} onToggle={onToggle} onChange={onChange} onClear={onClear} />}
        {products.length > 0 ? (
          <div aria-busy={pending} className={cn("transition-opacity", pending && "opacity-50")}>
            <ProductGrid products={products} eager={3} className="md:grid-cols-3" />
            <Pagination page={page} pageCount={pageCount} />
          </div>
        ) : (
          <div className="border border-line bg-white px-6 py-16 md:px-12 md:py-24">
            <h2 className="heading text-2xl">{active > 0 ? "No products match those filters." : "Nothing here yet."}</h2>
            <p className="mt-3 max-w-md text-soft">{active > 0 ? "Remove one or two, or send us" : "Send us"} the part you need and we will check stock for you.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              {active > 0 && <Button variant="ink" onClick={onClear}>Clear filters</Button>}
              <ButtonLink href="/contact" variant="outline">Ask about a part</ButtonLink>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
