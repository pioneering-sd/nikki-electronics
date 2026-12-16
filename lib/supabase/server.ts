import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/**
 * For public catalogue reads in lib/data. No cookies, so pages that use it can
 * stay static. Returns null until the env vars are set.
 */
export function createCatalogueClient() {
  if (!url || !key) return null;
  return createPlainClient(url, key, { auth: { persistSession: false } });
}

/** For signed-in requests. Reads cookies, which makes the route dynamic. */
export async function createClient() {
  if (!url || !key) return null;
  const cookieStore = await cookies();
  return createServerClient(url, key, {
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
