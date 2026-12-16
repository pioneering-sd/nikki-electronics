import type { Metadata } from "next";
import Link from "next/link";
import { ListingHeader } from "@/components/listing/listing-header";
import { ProductListing } from "@/components/listing/product-listing";
import { HeaderSearch } from "@/components/layout/header-search";
import { ProductGrid } from "@/components/product/product-card";
import { getBestSellers, searchProducts } from "@/lib/data";
import { pageMetadata } from "@/lib/seo/metadata";

async function readQuery(searchParams: PageProps<"/search">["searchParams"]) {
  const { q } = await searchParams;
  return (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 80) ?? "";
}

export async function generateMetadata({ searchParams }: PageProps<"/search">): Promise<Metadata> {
  const query = await readQuery(searchParams);
  return {
    ...pageMetadata({
      title: query ? `Search: ${query}` : "Search",
      description: "Search Diode parts by name, bulb socket, blade length or SKU.",
      path: "/search",
    }),
    robots: { index: false, follow: true },
  };
}

const suggestions = ["H4", "H7", "amber fog", "silicone beam", "adapter", "Corolla mat"];

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const query = await readQuery(searchParams);
  const results = await searchProducts(query);
  const crumbs = [{ name: "Search", href: "/search" }];

  if (results.length > 0) {
    return (
      <>
        <ListingHeader title={`“${query}”`} description={`${results.length} ${results.length === 1 ? "result" : "results"} across the catalogue.`} crumbs={crumbs} />
        <div className="container-site pb-24"><ProductListing key={query} products={results} /></div>
      </>
    );
  }

  const bestSellers = await getBestSellers(4);
  return (
    <>
      <ListingHeader
        title={query ? `Nothing found for “${query}”` : "Search"}
        description="Try the code on the old part: a bulb socket such as H4, a blade length such as 22, or a SKU."
        crumbs={crumbs}
      />
      <div className="container-site pb-24">
        <HeaderSearch id="page-search" className="max-w-xl" />
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Suggested searches">
          {suggestions.map((term) => (
            <li key={term}>
              <Link href={`/search?q=${encodeURIComponent(term)}`} className="inline-flex h-11 items-center rounded-md border border-line-strong px-4 text-[0.9375rem] transition-colors hover:border-ink">{term}</Link>
            </li>
          ))}
        </ul>
        <h2 className="heading mb-6 mt-16 text-2xl">Best sellers</h2>
        <ProductGrid products={bestSellers} className="md:grid-cols-4" />
      </div>
    </>
  );
}
