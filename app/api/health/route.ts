import { isLive } from "@/lib/data/live";
import { createCatalogueClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** 200 when the site can serve pages, 503 when its database does not answer. */
export async function GET() {
  let database: "ok" | "down" | "not connected" = "not connected";
  if (isLive) {
    const { error } = await createCatalogueClient({ cached: false })!.from("categories").select("id").limit(1);
    database = error ? "down" : "ok";
  }
  return Response.json({ status: database === "down" ? "degraded" : "ok", database }, {
    status: database === "down" ? 503 : 200, headers: { "Cache-Control": "no-store" },
  });
}
