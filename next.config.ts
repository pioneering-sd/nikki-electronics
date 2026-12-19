import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  // Put metadata in <head> for every client so link preview crawlers that are
  // not on the Next.js default list still find the Open Graph tags.
  htmlLimitedBots: /.*/,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: supabaseUrl
      ? [new URL("/storage/v1/object/public/**", supabaseUrl)]
      : [],
  },
  // Room for the 4 MB invoice on /warranty. Vercel stops at 4.5 MB.
  experimental: { serverActions: { bodySizeLimit: "4.4mb" } },
  // Fonts and artwork read from disk by the Open Graph image routes.
  outputFileTracingIncludes: {
    "/**/opengraph-image": ["./assets/**/*", "./public/products/**/*"],
  },
};

export default createMDX({ options: { remarkPlugins: ["remark-gfm"] } })(nextConfig);
