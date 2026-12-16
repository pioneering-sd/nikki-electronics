import { siteConfig } from "@/config/site";
import { homeWiperImages } from "@/lib/data/adapters";
import { ogContentType, ogSize, renderOgImage } from "@/lib/seo/og-image";

export const alt = `${siteConfig.brandName}, automotive lighting and accessories`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    title: "Car lighting, wipers and floor mats",
    kicker: "LED bulbs, silicone blades, fitted mats. Shipped internationally",
    image: { ...homeWiperImages.connector, fit: "cover" },
  });
}
