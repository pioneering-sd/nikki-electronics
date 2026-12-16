import type { Metadata } from "next";
import { HeaderSearch } from "@/components/layout/header-search";
import { CategoryArt } from "@/components/art/category-art";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page Not Found", description: "This page does not exist. Search the Diode catalogue by socket, blade length or SKU." };

export default function NotFound() {
  return (
    <section className="on-dark relative overflow-hidden bg-ink">
      <CategoryArt category="accessories" className="absolute -right-24 top-1/2 hidden h-[130%] -translate-y-1/2 text-white/25 md:block" />
      <div className="container-site relative py-24 md:py-40">
        <p className="label text-soft">404</p>
        <h1 className="display mt-4 max-w-2xl text-[2.75rem] md:text-7xl">No connection here.</h1>
        <p className="mt-5 max-w-md text-lg text-soft">This page does not exist, or the part has moved. Try a socket, a blade length or a SKU.</p>
        <HeaderSearch id="not-found-search" className="mt-8 max-w-md" />
        <div className="mt-5 flex flex-wrap gap-3">
          <ButtonLink href="/products">All products</ButtonLink>
          <ButtonLink href="/" variant="outline">Home</ButtonLink>
        </div>
      </div>
    </section>
  );
}
