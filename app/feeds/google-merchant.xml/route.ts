import { siteConfig } from "@/config/site";
import { getProductBySlug, getProducts } from "@/lib/data";
import { getImageUrl } from "@/lib/data/images";
import type { Product } from "@/lib/data/types";
import { absoluteUrl } from "@/lib/seo/site-url";

export const revalidate = 3600;
export const dynamic = "force-static";

const escape = (text: string) =>
  text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const tag = (name: string, value: string | undefined) => (value ? `<g:${name}>${escape(value)}</g:${name}>` : "");

/** Google refuses items without a photo, so products that have none are left out. */
function itemsOf(product: Product): string[] {
  const [main, ...others] = product.images.map((image) => absoluteUrl(getImageUrl(image.path)));
  if (!main) return [];
  const page = absoluteUrl(`/products/${product.slug}`);
  return product.variants.map((variant) => {
    const options = Object.values(variant.options).join(", ");
    return `<item>${[
      tag("id", variant.id),
      tag("title", [product.name, options].filter(Boolean).join(", ").slice(0, 150)),
      tag("description", (product.description || product.name).slice(0, 5000)),
      tag("link", product.variants.length > 1 ? `${page}?variant=${encodeURIComponent(variant.id)}` : page),
      tag("image_link", main),
      ...others.slice(0, 10).map((image) => tag("additional_image_link", image)),
      tag("availability", variant.inStock ? "in_stock" : "out_of_stock"),
      tag("price", `${variant.price.usd.toFixed(2)} USD`),
      tag("condition", "new"),
      tag("brand", product.brand),
      // GTIN is left out, because the catalogue holds none.
      variant.sku ? tag("mpn", variant.sku) : tag("identifier_exists", "no"),
      tag("product_type", product.categoryName),
      product.variants.length > 1 ? tag("item_group_id", product.slug.slice(0, 50)) : "",
    ].join("")}</item>`;
  });
}

const AT_ONCE = 10;

/** Product feed for Google Merchant Center. Prices are the US dollar ones that the product pages are served with. */
export async function GET() {
  const slugs = (await getProducts()).map(({ slug }) => slug);
  const items: string[] = [];
  for (let from = 0; from < slugs.length; from += AT_ONCE) {
    const products = await Promise.all(slugs.slice(from, from + AT_ONCE).map(getProductBySlug));
    items.push(...products.flatMap((product) => (product ? itemsOf(product) : [])));
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>${escape(siteConfig.brandName)}</title><link>${escape(absoluteUrl("/"))}</link><description>${escape(siteConfig.description)}</description>
${items.join("\n")}
</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
