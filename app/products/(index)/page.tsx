import { ListingHeader } from "@/components/listing/listing-header";
import { ProductListing } from "@/components/listing/product-listing";
import { getCategories, getProducts } from "@/lib/data";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "All Products",
  description: "Every LED bulb, fog light, silicone wiper blade, floor mat and accessory from Diode, with filters by socket, size and price.",
  path: "/products",
});

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  // Reading the query on the server means a shared, filtered link arrives already filtered.
  await searchParams;
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  return (
    <>
      <ListingHeader
        title="All products"
        description="Filter by socket or blade length to see only what fits."
        crumbs={[{ name: "All products", href: "/products" }]}
        links={categories}
      />
      <div className="container-site pb-24"><ProductListing products={products} /></div>
    </>
  );
}
