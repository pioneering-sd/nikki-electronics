"use client";

import { Command } from "cmdk";
import { ArrowRight, Clock, CornerDownLeft, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Price } from "@/components/currency/price";
import { ProductVisual } from "@/components/product/product-visual";
import { CloseButton, Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { ProductSummary } from "@/lib/data/types";
import { createPersistentStore } from "@/lib/persistent-store";
import { cn } from "@/lib/utils";

interface Suggestions {
  query: string;
  products: ProductSummary[];
  categories: { slug: string; name: string; parent: string }[];
  total: number;
}

const NONE: string[] = [];
const recentStore = createPersistentStore<string[]>("diode.searches", NONE, (raw) => {
  const parsed: unknown = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed.filter((entry) => typeof entry === "string") : null;
});
const RECENT = 5;
const DEBOUNCE_MS = 180;
const MIN_LENGTH = 2;

const item = "flex min-h-12 cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-[0.9375rem] data-[selected=true]:bg-paper data-[selected=true]:outline data-[selected=true]:outline-line-strong";
const group = "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-sm [&_[cmdk-group-heading]]:text-soft";

/** The header search box. Without JavaScript it is a plain link to the search page. */
export function SearchPalette({ className, shortcut = false }: { className?: string; shortcut?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [found, setFound] = useState<Suggestions | null>(null);
  const [failed, setFailed] = useState(false);
  const recent = recentStore.useStore();
  const query = text.trim();

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const typing = target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
      if ((event.key === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && !typing)) {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut]);

  useEffect(() => {
    if (query.length < MIN_LENGTH) return;
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: abort.signal });
        if (!response.ok) throw new Error(String(response.status));
        setFound({ ...(await response.json()), query });
        setFailed(false);
      } catch {
        if (!abort.signal.aborted) setFailed(true);
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [query]);

  const go = (href: string, remember = query) => {
    if (remember.length >= MIN_LENGTH) recentStore.set((list) => [remember, ...list.filter((entry) => entry !== remember)].slice(0, RECENT));
    setOpen(false);
    setText("");
    router.push(href);
  };
  const searchPage = (term: string) => `/search?q=${encodeURIComponent(term)}`;
  const searching = query.length >= MIN_LENGTH;
  const results = searching ? found : null;
  const upToDate = results?.query === query;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <a
        href="/search"
        role="button"
        aria-haspopup="dialog"
        onClick={(event) => { event.preventDefault(); setOpen(true); }}
        onKeyDown={(event) => { if (event.key === " ") { event.preventDefault(); setOpen(true); } }}
        className={cn("flex h-11 w-full items-center justify-between gap-3 rounded-md border border-line-strong bg-graphite pl-4 pr-3.5 text-base text-soft transition-colors hover:border-soft md:text-[0.9375rem]", className)}
      >
        <span className="truncate">Search by socket, blade length or SKU</span>
        <Search className="size-4.5 shrink-0" aria-hidden />
      </a>
      <DialogContent aria-describedby={undefined} className="top-0 flex h-dvh w-full max-w-none translate-y-0 flex-col overflow-hidden rounded-none md:top-[10dvh] md:h-auto md:max-h-[76dvh] md:w-[calc(100vw-4rem)] md:max-w-2xl md:rounded-lg">
        <DialogTitle className="sr-only">Search products</DialogTitle>
        <Command shouldFilter={false} loop label="Search products" className="flex min-h-0 flex-1 flex-col">
          <div className="flex shrink-0 items-center gap-3 border-b border-line-strong pl-5 pr-2 focus-within:border-ink">
            <Search className="size-5 shrink-0 text-soft" aria-hidden />
            <Command.Input value={text} onValueChange={setText} placeholder="H7, amber fog, 22 inch blade" className="h-15 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-soft" />
            <CloseButton />
          </div>
          <Command.List className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 md:min-h-72">
            {!searching && recent.length > 0 && (
              <Command.Group heading="Recent searches" className={group}>
                {recent.map((term) => (
                  <Command.Item key={term} value={`recent ${term}`} onSelect={() => go(searchPage(term), term)} className={item}><Clock className="size-4 text-soft" aria-hidden />{term}</Command.Item>
                ))}
                <Command.Item value="clear recent" onSelect={() => recentStore.set([])} className={cn(item, "text-soft")}>Clear recent searches</Command.Item>
              </Command.Group>
            )}
            {!searching && recent.length === 0 && <p className="px-3 py-6 text-soft">Type a bulb socket, a blade length, a product name or a SKU.</p>}
            {searching && (
              <div className={cn("transition-opacity", !upToDate && results && "opacity-60")}>
                {results && results.categories.length > 0 && (
                  <Command.Group heading="Categories" className={group}>
                    {results.categories.map((category) => (
                      <Command.Item key={category.slug} value={`category ${category.slug}`} onSelect={() => go(`/collections/${category.slug}`)} className={item}>
                        <span className="flex-1">{category.name}</span><span className="text-sm text-soft">{category.parent}</span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}
                {results && results.products.length > 0 && (
                  <Command.Group heading="Products" className={group}>
                    {results.products.map((product) => (
                      <Command.Item key={product.id} value={`product ${product.slug}`} onSelect={() => go(`/products/${product.slug}`)} className={item}>
                        <span className="relative size-13 shrink-0 overflow-hidden rounded-sm border border-line bg-white">
                          <ProductVisual image={product.image && { ...product.image, alt: "" }} category={product.category} categoryName={product.categoryName} sizes="52px" compact />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="line-clamp-2 font-medium leading-snug">{product.name}</span>
                          {!product.inStock && <span className="text-sm text-danger">Out of stock</span>}
                        </span>
                        <Price price={product.price} from={product.hasPriceRange} className="shrink-0 text-right" />
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}
                {upToDate && results.total === 0 && results.categories.length === 0 && <p className="px-3 py-6 text-soft">Nothing found for “{query}”. Try only the socket or the length.</p>}
                {!results && <p className="px-3 py-6 text-soft">{failed ? "Suggestions did not load. You can still open the full results." : "Searching"}</p>}
                <Command.Item value="see all" onSelect={() => go(searchPage(query))} className={cn(item, "mt-2 border-t border-line font-medium")}>
                  <span className="flex-1">See all results{upToDate && results.total > 0 && ` (${results.total})`}</span><ArrowRight className="size-4" aria-hidden />
                </Command.Item>
              </div>
            )}
          </Command.List>
          <p className="hidden shrink-0 items-center gap-2 border-t border-line px-5 py-2.5 text-sm text-soft md:flex">Arrow keys to move, <CornerDownLeft className="size-3.5" aria-label="Enter" /> to open, Esc to close</p>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
