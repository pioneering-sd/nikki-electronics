import { existsSync } from "node:fs";
import { join } from "node:path";
import { root } from "./paths";

const file = join(root, ".env.local");
if (existsSync(file)) process.loadEnvFile(file);

/** The new secret key, or the older service_role key. Never print either. */
export function adminCredentials(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  if (key.startsWith("sb_publishable_")) throw new Error("SUPABASE_SECRET_KEY holds the publishable key. Copy the secret key instead.");
  return { url, key };
}
