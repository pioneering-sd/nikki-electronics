import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ListingHeader } from "@/components/listing/listing-header";
import { ProductListing } from "@/components/listing/product-listing";
import { getCollectionBySlug, getSubcollections } from "@/lib/data";
import { loadListing } from "@/lib/listing-page";
import { pageMetadata } from "@/lib/seo/metadata";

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
  const collection = await getCollectionBySlug(slug);
  if (!collection) notFound();
  const [listing, subcollections] = await Promise.all([loadListing(searchParams, { collection: slug }), getSubcollections(slug)]);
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
      <div className="container-site pb-24"><ProductListing {...listing} /></div>
    </>
  );
}
