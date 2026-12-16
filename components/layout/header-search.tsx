import { Search } from "lucide-react";
import Form from "next/form";
import { cn } from "@/lib/utils";

export function HeaderSearch({ id, className }: { id: string; className?: string }) {
  return (
    <Form action="/search" role="search" className={cn("relative", className)}>
      <label htmlFor={id} className="sr-only">Search products</label>
      <input
        id={id}
        name="q"
        type="search"
        required
        placeholder="Search by socket, blade length or SKU"
        className="h-11 w-full rounded-md border border-line-strong bg-white pl-4 pr-12 text-base text-fg placeholder:text-soft transition-colors hover:border-soft focus:border-ink focus:outline-none in-[.on-dark]:bg-graphite in-[.on-dark]:focus:border-gold md:text-[0.9375rem] [&::-webkit-search-cancel-button]:hidden"
      />
      <button type="submit" aria-label="Search" className="absolute right-0 top-0 grid size-11 place-items-center text-soft transition-colors hover:text-fg in-[.on-dark]:hover:text-gold">
        <Search className="size-4.5" aria-hidden />
      </button>
    </Form>
  );
}
