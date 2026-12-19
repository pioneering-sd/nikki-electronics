import type { NextRequest } from "next/server";
import { getCollections, listProducts } from "@/lib/data";
import { emptyFilters } from "@/lib/listing";

const PRODUCTS = 6;
const CATEGORIES = 4;

/** Suggestions for the search box in the header. */
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim().slice(0, 80) ?? "";
  if (query.length < 2) return Response.json({ products: [], categories: [], total: 0 });

  const words = query.toLowerCase().split(/\s+/);
  const [{ products, total }, collections] = await Promise.all([
    listProducts({ search: query, filters: emptyFilters, page: 1 }), getCollections(),
  ]);
  const categories = collections
    .filter(({ name }) => words.every((word) => name.toLowerCase().includes(word)))
    .slice(0, CATEGORIES).map(({ slug, name, parent }) => ({ slug, name, parent: parent?.name ?? "" }));
  return Response.json(
    { products: products.slice(0, PRODUCTS), categories, total },
    { headers: { "Cache-Control": "public, max-age=60, s-maxage=600, stale-while-revalidate=3600" } },
  );
}
