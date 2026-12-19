import type { NextRequest } from "next/server";
import { getProductBySlug } from "@/lib/data";
import type { ProductSummary } from "@/lib/data/types";

const MAX = 48;

/** Current details for the products saved in someone's browser: wishlist and recently viewed. */
export async function GET(request: NextRequest) {
  const slugs = [...new Set((request.nextUrl.searchParams.get("slugs") ?? "").split(",").filter((slug) => /^[a-z0-9-]{1,200}$/.test(slug)))].slice(0, MAX);
  const found = await Promise.all(slugs.map(getProductBySlug));
  const products = found.filter((product) => product !== null).map((product): ProductSummary => ({
    id: product.id, slug: product.slug, name: product.name, brand: product.brand, sku: product.sku, category: product.category,
    categoryName: product.categoryName, subcategory: product.subcategory, keySpecs: product.keySpecs, image: product.image,
    price: product.price, hasPriceRange: product.hasPriceRange, sizes: product.sizes, sizesInStock: product.sizesInStock,
    adapters: product.adapters, inStock: product.inStock, isBestSeller: product.isBestSeller, createdAt: product.createdAt,
  }));
  return Response.json({ products }, { headers: { "Cache-Control": "public, max-age=60, s-maxage=600, stale-while-revalidate=3600" } });
}
