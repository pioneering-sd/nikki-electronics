import "server-only";
import { catalogueKeys } from "@/lib/supabase/keys";
import * as mock from "./mock/source";
import * as supabase from "./supabase/source";

/**
 * Data access layer. Pages import from here and nowhere else.
 * Reads Supabase when its keys are set, the sample catalogue otherwise.
 * DATA_SOURCE=mock or DATA_SOURCE=supabase decides it by hand.
 */
const wanted = process.env.DATA_SOURCE ?? "supabase";
if (process.env.DATA_SOURCE === "supabase" && !catalogueKeys) {
  console.warn("DATA_SOURCE is supabase but the Supabase keys are missing. Showing the sample catalogue.");
}
const source: typeof mock = wanted === "supabase" && catalogueKeys ? supabase : mock;

export const {
  getCategories,
  getCollections,
  getCollectionBySlug,
  /** Subcategories shown as quick links at the top of a category page. */
  getSubcollections,
  getProducts,
  getProductBySlug,
  getBestSellers,
  getRelatedProducts,
  /** One page of a filtered listing, with its filter choices. */
  listProducts,
  /** Rows for the bulb comparison table on the home page. */
  getRangeTable,
  searchProducts,
} = source;

export type * from "./types";
