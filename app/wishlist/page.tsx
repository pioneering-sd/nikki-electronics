import { WishlistPage } from "@/components/saved/wishlist-page";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Wishlist",
  description: "The parts you saved on this device, with today's prices in your currency.",
  path: "/wishlist",
});

export default function Page() {
  return (
    <div className="container-site pb-24">
      <Breadcrumbs crumbs={[{ name: "Wishlist", href: "/wishlist" }]} />
      <h1 className="display pt-4 text-[2.5rem] md:pt-8 md:text-5xl">Wishlist</h1>
      <p className="mt-4 text-soft">Saved on this device only.</p>
      <WishlistPage />
    </div>
  );
}
