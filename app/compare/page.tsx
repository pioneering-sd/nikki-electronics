import type { Metadata } from "next";
import { CompareFromList } from "@/components/compare/compare-from-list";
import { CompareTable } from "@/components/compare/compare-table";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getProductBySlug } from "@/lib/data";
import { MAX_COMPARE } from "@/lib/limits";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Compare parts",
  description: "Put up to four parts side by side and see where their specifications differ.",
  path: "/compare",
});

export default async function ComparePage({ searchParams }: PageProps<"/compare">) {
  const { items } = await searchParams;
  const asked = [...new Set((Array.isArray(items) ? items.join() : items ?? "").split(",").filter((slug) => /^[a-z0-9-]{1,200}$/.test(slug)))].slice(0, MAX_COMPARE);
  const products = (await Promise.all(asked.map(getProductBySlug))).filter((product) => product !== null);
  return (
    <div className="container-site pb-24">
      <Breadcrumbs crumbs={[{ name: "Compare", href: "/compare" }]} />
      <h1 className="display pt-4 text-[2.5rem] md:pt-8 md:text-5xl">Compare parts</h1>
      {products.length > 0 ? <CompareTable products={products} /> : <CompareFromList />}
    </div>
  );
}
