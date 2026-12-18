import { ListingHeader } from "@/components/listing/listing-header";
import { ProductListing } from "@/components/listing/product-listing";
import { getCategories } from "@/lib/data";
import { loadListing } from "@/lib/listing-page";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "All Products",
  description: "Every LED bulb, fog light, offroad light, silicone wiper blade, floor mat and accessory at Diode, with filters by socket, size and price.",
  path: "/products",
});

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const [listing, categories] = await Promise.all([loadListing(searchParams), getCategories()]);
  return (
    <>
      <ListingHeader
        title="All products"
        description="Filter by socket or blade length to see only what fits."
        crumbs={[{ name: "All products", href: "/products" }]}
        links={categories}
      />
      <div className="container-site pb-24"><ProductListing {...listing} /></div>
    </>
  );
}
