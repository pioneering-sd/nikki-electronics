/**
 * Turns a stored image path into a URL.
 * Today images live in /public/products. When they move to Supabase Storage,
 * set NEXT_PUBLIC_PRODUCT_IMAGE_SOURCE=supabase and every image follows.
 */
export function getImageUrl(path: string): string {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (process.env.NEXT_PUBLIC_PRODUCT_IMAGE_SOURCE === "supabase" && supabaseUrl) {
    return `${supabaseUrl}/storage/v1/object/public/product-images/${path}`;
  }
  return `/products/${path}`;
}
