"use client";

import { Check } from "lucide-react";
import { Slider } from "radix-ui";
import { useState, type ReactNode } from "react";
import { Price } from "@/components/currency/price";
import { usd } from "@/lib/currency/money";
import { sizeKey, type Facets, type ListingFilters, type ListKey } from "@/lib/listing";
import { cn } from "@/lib/utils";

interface FilterPanelProps {
  facets: Facets;
  filters: ListingFilters;
  onToggle: (key: ListKey, value: string) => void;
  onChange: (patch: Partial<ListingFilters>) => void;
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-b border-line py-6 first:pt-0 last:border-b-0">
      <legend className="heading float-left mb-3 w-full text-base">{title}</legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

function CheckRow({ label, count, checked, onChange }: { label: string; count?: number; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-3 text-[0.9375rem]">
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span className="grid size-5 shrink-0 place-items-center rounded-sm border border-line-strong bg-white text-transparent transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-gold peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
        <Check className="size-3.5" strokeWidth={3} aria-hidden />
      </span>
      <span className="flex-1">{label}</span>
      {count !== undefined && <span className="text-sm text-soft tabular-nums">{count}</span>}
    </label>
  );
}

function ChipGroup({ values, selected, onToggle, label }: { values: string[]; selected: string[]; onToggle: (value: string) => void; label: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {values.map((value) => {
        const active = selected.includes(sizeKey(value));
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(sizeKey(value))}
            className={cn(
              "h-10 min-w-12 rounded-md border px-2.5 text-sm transition-colors",
              active ? "border-ink bg-ink text-white" : "border-line-strong bg-white hover:border-ink",
            )}
          >
            {value}
          </button>
        );
      })}
    </div>
  );
}

function PriceRange({ bounds, filters, onChange }: { bounds: Facets["price"]; filters: ListingFilters; onChange: FilterPanelProps["onChange"] }) {
  const applied: [number, number] = [
    Math.max(bounds.min, filters.min ?? bounds.min),
    Math.min(bounds.max, filters.max ?? bounds.max),
  ];
  const [dragging, setDragging] = useState<[number, number] | null>(null);
  const [low, high] = dragging ?? applied;

  return (
    <div>
      <Slider.Root
        className="relative flex h-11 touch-none select-none items-center"
        min={bounds.min}
        max={bounds.max}
        step={1}
        minStepsBetweenThumbs={1}
        value={[low, high]}
        onValueChange={([min, max]) => setDragging([min, max])}
        onValueCommit={([min, max]) => {
          setDragging(null);
          onChange({ min: min <= bounds.min ? null : min, max: max >= bounds.max ? null : max });
        }}
      >
        <Slider.Track className="relative h-0.5 grow bg-line-strong">
          <Slider.Range className="absolute h-full bg-ink" />
        </Slider.Track>
        {["Lowest price", "Highest price"].map((label) => (
          <Slider.Thumb key={label} aria-label={label} className="block size-5 cursor-grab rounded-full border-2 border-ink bg-gold active:cursor-grabbing" />
        ))}
      </Slider.Root>
      <div className="flex justify-between text-sm">
        <Price price={usd(low)} whole />
        <Price price={usd(high)} whole />
      </div>
    </div>
  );
}

export function FilterPanel({ facets, filters, onToggle, onChange }: FilterPanelProps) {
  return (
    <div>
      {facets.categories.length > 1 && (
        <Group title="Category">
          {facets.categories.map(({ value, label, count }) => (
            <CheckRow key={value} label={label} count={count} checked={filters.category.includes(value)} onChange={() => onToggle("category", value)} />
          ))}
        </Group>
      )}
      {facets.sockets.length > 1 && (
        <Group title="Bulb socket">
          <ChipGroup label="Bulb socket" values={facets.sockets} selected={filters.size} onToggle={(value) => onToggle("size", value)} />
        </Group>
      )}
      {facets.lengths.length > 1 && (
        <Group title="Blade length">
          <ChipGroup label="Blade length" values={facets.lengths} selected={filters.size} onToggle={(value) => onToggle("size", value)} />
        </Group>
      )}
      {facets.dimensions.length > 1 && (
        <Group title="Size">
          <ChipGroup label="Size" values={facets.dimensions} selected={filters.size} onToggle={(value) => onToggle("size", value)} />
        </Group>
      )}
      {facets.adapters.length > 1 && (
        <Group title="Wiper adapter">
          <ChipGroup label="Wiper adapter" values={facets.adapters} selected={filters.adapter} onToggle={(value) => onToggle("adapter", value)} />
        </Group>
      )}
      {facets.brands.length > 1 && (
        <Group title="Brand">
          {facets.brands.map(({ value, label, count }) => (
            <CheckRow key={value} label={label} count={count} checked={filters.brand.includes(value)} onChange={() => onToggle("brand", value)} />
          ))}
        </Group>
      )}
      {facets.price.max > facets.price.min && (
        <Group title="Price">
          <PriceRange bounds={facets.price} filters={filters} onChange={onChange} />
        </Group>
      )}
      <Group title="Availability">
        <CheckRow label="In stock only" checked={filters.inStock} onChange={() => onChange({ inStock: !filters.inStock })} />
      </Group>
    </div>
  );
}
