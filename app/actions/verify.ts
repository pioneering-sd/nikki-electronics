"use server";

import { sampleCodes } from "@/lib/content/sample";
import { isLive } from "@/lib/data/live";
import { withinLimit } from "@/lib/server/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";

export type VerifyResult = "valid" | "checked" | "not_found" | "limited" | "offline";

const MAX_TRIES = 8;
const PER_SECONDS = 900;

/**
 * Looks a pack code up. Every code that is not on file gets the same answer,
 * whatever it looks like, so nobody can learn the format by guessing.
 */
export async function verifyCode(_previous: VerifyResult | null, form: FormData): Promise<VerifyResult> {
  if (form.get("website")) return "not_found";
  if (!(await withinLimit("verify", MAX_TRIES, PER_SECONDS))) return "limited";
  const code = String(form.get("code") ?? "").slice(0, 80).toUpperCase().replace(/[^A-Z0-9]/g, "");

  if (!isLive) return sampleCodes.includes(code) ? "valid" : "not_found";
  const client = createAdminClient();
  if (!client) return "offline";
  const { data, error } = await client.rpc("check_authenticity_code", { input: code });
  if (!error) return data as VerifyResult;
  console.error(`Code check failed: ${error.code}`);
  return "offline";
}
