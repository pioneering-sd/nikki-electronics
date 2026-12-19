import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

const salt = process.env.SUPABASE_SECRET_KEY || process.env.REVALIDATE_SECRET || "diode-local";

/** Set by Vercel. The address itself is never stored, only a keyed hash of it. */
async function visitorHash() {
  const list = await headers();
  const address = list.get("x-vercel-forwarded-for") ?? list.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  return createHmac("sha256", salt).update(address).digest("hex").slice(0, 32);
}

/** Fallback when there is no secret key. Counts per running server, so it is looser. */
const local = new Map<string, { hits: number; resetsAt: number }>();

function takeLocal(key: string, max: number, seconds: number) {
  const now = Date.now();
  if (local.size > 5000) for (const [name, entry] of local) if (entry.resetsAt < now) local.delete(name);
  const entry = local.get(key);
  if (!entry || entry.resetsAt < now) {
    local.set(key, { hits: 1, resetsAt: now + seconds * 1000 });
    return true;
  }
  entry.hits += 1;
  return entry.hits <= max;
}

/** False once this visitor has used `action` more than `max` times within `seconds`. */
export async function withinLimit(action: string, max: number, seconds: number): Promise<boolean> {
  const key = `${action}:${await visitorHash()}`;
  const client = createAdminClient();
  if (!client) return takeLocal(key, max, seconds);
  const { data, error } = await client.rpc("take_rate_limit", { limit_key: key, max_hits: max, window_seconds: seconds });
  if (!error) return data === true;
  console.error(`Rate limit failed: ${error.code}`);
  return takeLocal(key, max, seconds);
}
