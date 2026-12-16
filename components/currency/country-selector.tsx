"use client";

import { Command } from "cmdk";
import { Check, ChevronDown, Search } from "lucide-react";
import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { countries } from "@/lib/currency/countries";
import { currencySymbol } from "@/lib/currency/format";
import { cn } from "@/lib/utils";
import { useCurrency } from "./currency-provider";

const plain = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Country name first, then ISO code or currency code, then anywhere in the name. */
function rank(value: string, search: string) {
  const query = plain(search.trim());
  const [name, code, currency] = plain(value).split("|");
  if (name.startsWith(query)) return 1;
  if (code === query || currency === query) return 0.9;
  if (name.split(/[\s(]+/).some((word) => word.startsWith(query))) return 0.8;
  return name.includes(query) || currency.startsWith(query) ? 0.4 : 0;
}

export function CountrySelector({ className, align = "end" }: { className?: string; align?: "start" | "end" }) {
  const { country, setCountry } = useCurrency();
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className={cn("group inline-flex items-center gap-1.5 text-[0.8125rem] text-fg", className)}
        aria-label={`Country and currency: ${country.name}, ${country.currency}. Change`}
      >
        <span className="price max-w-44 truncate">{country.name}</span>
        <span aria-hidden className="text-line-strong">|</span>
        <span className="price whitespace-nowrap">
          {country.currency} {currencySymbol(country.currency) !== country.currency && currencySymbol(country.currency)}
        </span>
        <ChevronDown className="size-3.5 text-soft transition-transform group-data-[state=open]:rotate-180" aria-hidden />
      </PopoverTrigger>
      <PopoverContent align={align} className="on-dark w-[min(22rem,calc(100vw-1.5rem))] border-line-strong bg-graphite" aria-label="Choose your country and currency">
        <Command filter={rank} defaultValue={`${country.name}|${country.code}|${country.currency}`} label="Countries">
          <div className="flex items-center gap-2.5 border-b border-line-strong px-4 focus-within:border-gold">
            <Search className="size-4 text-soft" aria-hidden />
            <Command.Input placeholder="Search country or currency" className="h-12 w-full bg-transparent text-base text-fg outline-none placeholder:text-soft md:text-[0.9375rem]" />
          </div>
          <Command.List className="max-h-[min(22rem,50dvh)] overflow-y-auto overscroll-contain p-1.5">
            <Command.Empty className="px-3 py-8 text-center text-sm text-soft">No country matches that search.</Command.Empty>
            {countries.map((entry) => {
              const selected = entry.code === country.code;
              return (
                <Command.Item
                  key={entry.code}
                  value={`${entry.name}|${entry.code}|${entry.currency}`}
                  onSelect={() => {
                    setCountry(entry.code);
                    setOpen(false);
                  }}
                  className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 text-[0.9375rem] data-[selected=true]:bg-steel"
                >
                  <Check className={cn("size-4 shrink-0 text-gold", !selected && "invisible")} aria-hidden />
                  <span className="min-w-0 flex-1 truncate">{entry.name}</span>
                  <span className="label whitespace-nowrap text-soft">
                    {entry.currency} {currencySymbol(entry.currency) !== entry.currency && currencySymbol(entry.currency)}
                  </span>
                </Command.Item>
              );
            })}
          </Command.List>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
