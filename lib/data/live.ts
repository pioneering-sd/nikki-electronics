import { catalogueKeys } from "@/lib/supabase/keys";

if (process.env.DATA_SOURCE === "supabase" && !catalogueKeys) {
  console.warn("DATA_SOURCE is supabase but the Supabase keys are missing. Showing the sample catalogue.");
}

/** True when pages read Supabase, false when they show the sample data. */
export const isLive = (process.env.DATA_SOURCE || "supabase") === "supabase" && catalogueKeys !== null;
