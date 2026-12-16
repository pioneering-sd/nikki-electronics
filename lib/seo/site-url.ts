/** Absolute base URL. Works with no env vars set, locally and on Vercel. */
export function getSiteUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return new URL(explicit);
  const vercelHost =
    process.env.VERCEL_ENV === "production"
      ? process.env.VERCEL_PROJECT_PRODUCTION_URL
      : (process.env.VERCEL_BRANCH_URL ?? process.env.VERCEL_URL);
  return new URL(vercelHost ? `https://${vercelHost}` : "http://localhost:3000");
}

export const absoluteUrl = (path: string) => new URL(path, getSiteUrl()).toString();

export const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
