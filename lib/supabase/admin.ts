import "server-only";
import { createClient } from "@supabase/supabase-js";
import { catalogueKeys } from "./keys";

const secret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

/**
 * Bypasses row level security. Only for what visitors must not do directly:
 * code checks, rate limits and invoice uploads. Null without the secret key.
 */
export function createAdminClient() {
  if (!catalogueKeys || !secret) return null;
  return createClient(catalogueKeys.url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}
