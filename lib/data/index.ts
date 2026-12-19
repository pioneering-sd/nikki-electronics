import "server-only";
import { isLive } from "./live";
import * as mock from "./mock/source";
import * as supabase from "./supabase/source";

/**
 * Data access layer. Pages import from here and nowhere else.
 * Reads Supabase when its keys are set, the sample catalogue otherwise.
 * DATA_SOURCE=mock or DATA_SOURCE=supabase decides it by hand.
 */
const source: typeof mock = isLive ? supabase : mock;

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
