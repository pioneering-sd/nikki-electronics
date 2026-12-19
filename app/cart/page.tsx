import { CartPage } from "@/components/cart/cart-page";
import { getUnservedCountries } from "@/lib/content";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = {
  ...pageMetadata({ title: "Cart", description: "Review the parts in your cart, change quantities and see the subtotal in your currency.", path: "/cart" }),
  robots: { index: false, follow: true },
};

/** Countries we stop or start shipping to show up within the hour. */
export const revalidate = 3600;

export default async function Page() {
  return (
    <div className="container-site pb-24 pt-10 md:pt-16">
      <h1 className="display mb-8 text-[2.25rem] md:mb-10 md:text-5xl">Cart</h1>
      <CartPage unserved={await getUnservedCountries()} />
    </div>
  );
}
