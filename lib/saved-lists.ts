"use client";

import { MAX_COMPARE } from "@/lib/limits";
import { createPersistentStore } from "@/lib/persistent-store";

/**
 * Lists of products a visitor keeps: wishlist, compare and recently viewed.
 * They hold slugs only. To move one to customer accounts, give it the same
 * three functions backed by an API and nothing else has to change.
 */
export interface SavedList {
  /** Newest first. Empty on the server and while hydrating. */
  useSlugs: () => string[];
  add: (slug: string) => void;
  remove: (slug: string) => void;
}

const EMPTY: string[] = [];

function createSavedList(key: string, max: number): SavedList {
  const store = createPersistentStore<string[]>(key, EMPTY, (raw) => {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((slug) => typeof slug === "string").slice(0, max) : null;
  });
  return {
    useSlugs: store.useStore,
    add: (slug) => store.set((slugs) => [slug, ...slugs.filter((entry) => entry !== slug)].slice(0, max)),
    remove: (slug) => store.set((slugs) => slugs.filter((entry) => entry !== slug)),
  };
}

export const wishlist = createSavedList("diode.wishlist", 48);
export const compareList = createSavedList("diode.compare", MAX_COMPARE);
export const recentlyViewed = createSavedList("diode.viewed", 9);

export const compareHref = (slugs: string[]) => `/compare?items=${slugs.join(",")}`;
