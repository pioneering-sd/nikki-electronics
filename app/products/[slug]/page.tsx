import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BuyBox } from "@/components/product/buy-box";
import { ProductGrid } from "@/components/product/product-card";
import { ProductDetails } from "@/components/product/product-details";
import { ProductFeatures } from "@/components/product/product-features";
import { ProductGallery } from "@/components/product/product-gallery";
import { JsonLd } from "@/components/seo-json-ld";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getCollectionBySlug, getProductBySlug, getProducts, getRelatedProducts } from "@/lib/data";
import { productJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

/** Matches the hour that catalogue reads are kept. New products get a page on first visit. */
export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getProducts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  return pageMetadata({
    title: product.name,
    description: product.description,
    path: `/products/${slug}`,
    ownImage: true,
  });
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const [collection, related] = await Promise.all([getCollectionBySlug(product.subcategory || product.category), getRelatedProducts(product)]);

  return (
    <>
      <JsonLd data={productJsonLd(product)} />
      <div className="container-site">
        <Breadcrumbs crumbs={[
          ...(collection?.parent ? [{ name: collection.parent.name, href: `/collections/${collection.parent.slug}` }] : []),
          { name: collection?.name ?? product.categoryName, href: `/collections/${collection?.slug ?? product.category}` },
          { name: product.name, href: `/products/${product.slug}` },
        ]} />
        <div className="grid gap-x-12 gap-y-9 pb-14 lg:grid-cols-12 xl:gap-x-16">
          <div className="min-w-0 lg:col-span-7">
            <div className="lg:sticky lg:top-36">
              <ProductGallery images={product.images} category={product.category} categoryName={product.categoryName} productName={product.name} />
            </div>
          </div>
          <div className="min-w-0 lg:col-span-5"><BuyBox product={product} /></div>
        </div>
      </div>
      <div className="border-t border-line bg-white"><ProductDetails product={product} /></div>
      {product.features.length > 0 && <ProductFeatures product={product} />}
      {related.length > 0 && (
        <section className="container-site py-16 md:py-24">
          <h2 className="heading mb-8 text-2xl md:text-[1.75rem]">Similar parts</h2>
          <ProductGrid products={related} className="md:grid-cols-4" />
        </section>
      )}
    </>
  );
}
