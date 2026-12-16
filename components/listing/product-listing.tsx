"use client";

import { SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ProductGrid } from "@/components/product/product-card";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog, DialogTrigger, SheetContent } from "@/components/ui/dialog";
import { Select } from "@/components/ui/field";
import type { ProductSummary } from "@/lib/data/types";
import {
  applyFilters, buildFacets, countActive, emptyFilters, parseFilters, sortOptions, writeFilters,
  type ListingFilters, type ListKey, type SortKey,
} from "@/lib/listing";
import { ActiveFilters } from "./active-filters";
import { FilterPanel } from "./filter-panel";

/** Filters run in the browser and live in the URL, so every view can be shared. */
export function ProductListing({ products }: { products: ProductSummary[] }) {
  const searchParams = useSearchParams();
  const [sheetOpen, setSheetOpen] = useState(false);
  const filters = useMemo(() => parseFilters(new URLSearchParams(searchParams)), [searchParams]);
  const facets = useMemo(() => buildFacets(products), [products]);
  const visible = useMemo(() => applyFilters(products, filters), [products, filters]);
  const active = countActive(filters);

  const commit = (next: ListingFilters) => {
    const query = writeFilters(next, new URLSearchParams(window.location.search));
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  };
  const onChange = (patch: Partial<ListingFilters>) => commit({ ...filters, ...patch });
  const onToggle = (key: ListKey, value: string) => {
    const current = filters[key];
    onChange({ [key]: current.includes(value) ? current.filter((entry) => entry !== value) : [...current, value] });
  };
  const onClear = () => commit({ ...emptyFilters, sort: filters.sort });

  const countLabel = `${visible.length} ${visible.length === 1 ? "product" : "products"}`;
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
        {visible.length > 0 ? (
          <ProductGrid products={visible} eager={3} className="md:grid-cols-3" />
        ) : (
          <div className="border border-line bg-white px-6 py-16 md:px-12 md:py-24">
            <h2 className="heading text-2xl">No products match those filters.</h2>
            <p className="mt-3 max-w-md text-soft">Remove one or two, or send us the part you need and we will check stock for you.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button variant="ink" onClick={onClear}>Clear filters</Button>
              <ButtonLink href="/contact" variant="outline">Ask about a part</ButtonLink>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
