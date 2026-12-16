import Link from "next/link";
import { Assurances } from "@/components/home/assurances";
import { BulbRange } from "@/components/home/bulb-range";
import { CategoryTiles } from "@/components/home/category-tiles";
import { DealerBand } from "@/components/home/dealer-band";
import { FindYourFit } from "@/components/home/find-your-fit";
import { Hero } from "@/components/home/hero";
import { Newsletter } from "@/components/home/newsletter";
import { VideoRow } from "@/components/home/video-row";
import { WiperFeature } from "@/components/home/wiper-feature";
import { ProductGrid } from "@/components/product/product-card";
import { siteConfig } from "@/config/site";
import { getBestSellers, getProducts } from "@/lib/data";
import { buildFacets } from "@/lib/listing";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: `${siteConfig.brandName} | LED lighting, wiper blades and floor mats`,
  description: siteConfig.description,
  path: "/",
  absoluteTitle: true,
});

export default async function HomePage() {
  const [products, bestSellers] = await Promise.all([getProducts(), getBestSellers(8)]);
  const { sockets, lengths, adapters } = buildFacets(products);
  return (
    <>
      <Hero />
      <CategoryTiles />
      <FindYourFit sockets={sockets} lengths={lengths} adapters={adapters} />
      <section aria-labelledby="best-title" className="container-site py-16 md:py-24">
        <div className="mb-8 flex items-end justify-between gap-6 md:mb-10">
          <h2 id="best-title" className="display text-[2rem] md:text-[2.75rem]">Best sellers</h2>
          <Link href="/collections/best-sellers" className="link shrink-0 pb-1.5">See all</Link>
        </div>
        <ProductGrid products={bestSellers} className="md:grid-cols-3 lg:grid-cols-4" />
      </section>
      <BulbRange />
      <WiperFeature />
      <VideoRow />
      <Assurances />
      <DealerBand />
      <Newsletter />
    </>
  );
}
