import { createBrowserClient } from "@supabase/ssr";
import { catalogueKeys } from "./keys";

/** Browser client. Not used yet. Returns null until the env vars are set. */
export function createClient() {
  return catalogueKeys && createBrowserClient(catalogueKeys.url, catalogueKeys.key);
}
