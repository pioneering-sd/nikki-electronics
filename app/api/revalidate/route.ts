import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { CATALOGUE_TAG } from "@/lib/supabase/server";

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Refreshes every catalogue page. Send `Authorization: Bearer <REVALIDATE_SECRET>`. */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return Response.json({ error: "REVALIDATE_SECRET is not set." }, { status: 503 });
  const given = request.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  if (!timingSafeEqual(digest(given), digest(secret))) return Response.json({ error: "Not allowed." }, { status: 401 });
  revalidateTag(CATALOGUE_TAG, { expire: 0 });
  return Response.json({ revalidated: true });
}
