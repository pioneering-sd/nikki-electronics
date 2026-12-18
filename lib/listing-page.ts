import "server-only";
import { listProducts } from "./data";
import type { ListingQuery } from "./data/types";
import { parseFilters, parsePage } from "./listing";

/** Reads the filters and page from the address and fetches that page of products. */
export async function loadListing(
  searchParams: Promise<Record<string, string | string[] | undefined>>,
  scope: Pick<ListingQuery, "collection" | "search"> = {},
) {
  const entries = Object.entries(await searchParams).flatMap(([key, value]) => {
    const first = Array.isArray(value) ? value[0] : value;
    return first === undefined ? [] : [[key, first]];
  });
  const params = new URLSearchParams(entries);
  const filters = parseFilters(params);
  const page = parsePage(params);
  const result = await listProducts({ ...scope, filters, page });
  // Past the last page, such as an old link after products were removed.
  if (result.products.length === 0 && page > 1) {
    return { filters, page: 1, result: await listProducts({ ...scope, filters, page: 1 }) };
  }
  return { filters, page, result };
}
