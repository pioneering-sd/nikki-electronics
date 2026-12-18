import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { catalogueKeys } from "./keys";

/** Clears every cached catalogue read. Used by /api/revalidate. */
export const CATALOGUE_TAG = "catalogue";
const ONE_HOUR = 3600;

/**
 * For public catalogue reads and enquiries. No cookies, so pages that use it
 * can stay static. Returns null until the env vars are set.
 */
export function createCatalogueClient({ cached }: { cached: boolean }) {
  if (!catalogueKeys) return null;
  return createPlainClient(catalogueKeys.url, catalogueKeys.key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      // Database functions are called with POST, which Next.js caches only when asked.
      fetch: (input, init) => fetch(input, cached
        ? { ...init, cache: "force-cache", next: { revalidate: ONE_HOUR, tags: [CATALOGUE_TAG] } }
        : { ...init, cache: "no-store" }),
    },
  });
}

/** For signed-in requests. Reads cookies, which makes the route dynamic. */
export async function createClient() {
  if (!catalogueKeys) return null;
  const cookieStore = await cookies();
  return createServerClient(catalogueKeys.url, catalogueKeys.key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components cannot write cookies. Session refresh belongs in proxy.ts.
        }
      },
    },
  });
}
