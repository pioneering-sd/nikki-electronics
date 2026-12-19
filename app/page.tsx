import Link from "next/link";
import { Assurances } from "@/components/home/assurances";
import { BulbRange } from "@/components/home/bulb-range";
import { CategoryTiles } from "@/components/home/category-tiles";
import { DealerBand } from "@/components/home/dealer-band";
import { FindYourFit } from "@/components/home/find-your-fit";
import { Hero } from "@/components/home/hero";
import { Marketplaces } from "@/components/home/marketplaces";
import { Newsletter } from "@/components/home/newsletter";
import { PromoStrip } from "@/components/home/promo-strip";
import { VideoRow } from "@/components/home/video-row";
import { WiperFeature } from "@/components/home/wiper-feature";
import { ProductGrid } from "@/components/product/product-card";
import { siteConfig } from "@/config/site";
import { getHeroBanners, getVehicles } from "@/lib/content";
import { getBestSellers, listProducts } from "@/lib/data";
import { emptyFilters } from "@/lib/listing";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: `${siteConfig.brandName} | LED lighting, wiper blades and floor mats`,
  description: siteConfig.description,
  path: "/",
  absoluteTitle: true,
});

/** Matches the hour that catalogue reads are kept. */
export const revalidate = 3600;

export default async function HomePage() {
  const facetsOf = async (collection: string) => (await listProducts({ collection, filters: emptyFilters, page: 1 })).facets;
  const [bestSellers, headlights, fogLights, wipers, banners, vehicles] = await Promise.all([
    getBestSellers(8), facetsOf("led-headlights"), facetsOf("fog-lights"), facetsOf("wiper-blades"), getHeroBanners(), getVehicles(),
  ]);
  return (
    <>
      <Hero banners={banners} />
      <PromoStrip />
      <CategoryTiles />
      <FindYourFit sockets={{ "led-headlights": headlights.sockets, "fog-lights": fogLights.sockets }} lengths={wipers.lengths} adapters={wipers.adapters} hasVehicles={vehicles.length > 0} />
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
      <Marketplaces />
      <Newsletter />
    </>
  );
}
