import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ListingHeader } from "@/components/listing/listing-header";
import { ProductListing } from "@/components/listing/product-listing";
import { getCollectionBySlug, getCollections, getProducts, getSubcollections } from "@/lib/data";
import { pageMetadata } from "@/lib/seo/metadata";

/** Unknown slugs return a real 404. Set to true once collections come from Supabase. */
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getCollections()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) return {};
  return pageMetadata({
    title: collection.name,
    description: collection.description,
    path: `/collections/${slug}`,
    ownImage: true,
  });
}

export default async function CollectionPage({ params, searchParams }: PageProps<"/collections/[slug]">) {
  const { slug } = await params;
  await searchParams;
  const collection = await getCollectionBySlug(slug);
  if (!collection) notFound();
  const [products, subcollections] = await Promise.all([getProducts(slug), getSubcollections(slug)]);
  const { parent } = collection;

  return (
    <>
      <ListingHeader
        title={collection.name}
        description={collection.description}
        crumbs={[
          ...(parent ? [{ name: parent.name, href: `/collections/${parent.slug}` }] : []),
          { name: collection.name, href: `/collections/${slug}` },
        ]}
        links={subcollections}
      />
      <div className="container-site pb-24"><ProductListing products={products} /></div>
    </>
  );
}
