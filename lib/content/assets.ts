import { catalogueKeys } from "@/lib/supabase/keys";

/** Public URL of a file in the site-assets bucket. */
export const assetUrl = (path: string) =>
  `${catalogueKeys?.url ?? ""}/storage/v1/object/public/site-assets/${path.split("/").map(encodeURIComponent).join("/")}`;
