import Image from "next/image";
import Link from "next/link";
import { Price } from "@/components/currency/price";
import { AdapterDialog } from "@/components/product/adapter-dialog";
import { ButtonLink } from "@/components/ui/button";
import { getProductBySlug } from "@/lib/data";
import { homeWiperImages } from "@/lib/data/adapters";
import { getImageUrl } from "@/lib/data/images";
import { cn } from "@/lib/utils";

const blades = [
  { slug: "diode-silicone-beam-wiper-blade", image: homeWiperImages.connector, line: "One piece, full-length spoiler", className: "md:col-span-5", fit: "object-cover" },
  { slug: "diode-silicone-hybrid-wiper-blade", image: homeWiperImages.hybrid, line: "Framed, under a hard shell", className: "md:col-span-4", fit: "object-contain p-6" },
  { slug: "diode-silicone-flat-wiper-blade", image: homeWiperImages.flat, line: "Low profile, clip fitting", className: "md:col-span-3", fit: "object-cover object-top" },
];

export async function WiperFeature() {
  const products = await Promise.all(blades.map((blade) => getProductBySlug(blade.slug)));
  return (
    <section aria-labelledby="wiper-title" className="bg-white">
      <div className="container-site py-16 md:py-28">
        <div className="grid items-center gap-x-14 gap-y-9 lg:grid-cols-12">
          <figure className="reveal lg:col-span-7">
            <div className="relative aspect-[2/1] overflow-hidden rounded-md">
              <Image src={getImageUrl(homeWiperImages.glass.path)} alt={homeWiperImages.glass.alt} fill sizes="(min-width: 1024px) 780px, 100vw" className="object-cover" />
            </div>
            <figcaption className="mt-3 grid grid-cols-[45.4%_1fr] text-[0.9375rem]">
              <span className="font-medium">Diode silicone</span>
              <span className="text-soft">Normal blade</span>
            </figcaption>
          </figure>
          <div className="lg:col-span-5">
            <h2 id="wiper-title" className="display text-[2.25rem] md:text-[3.25rem]">Rain beads up and leaves.</h2>
            <p className="mt-5 max-w-md text-lg text-soft">
              A silicone edge lays a thin water-repellent film on the glass as it wipes. It stays flexible in heat and cold, so it runs quietly and keeps its line.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <ButtonLink href="/collections/wiper-blades" variant="ink" size="lg">Shop wiper blades</ButtonLink>
              <AdapterDialog className="min-h-11 text-base" />
            </div>
          </div>
        </div>
        <ul className="mt-14 grid gap-x-4 gap-y-8 md:mt-20 md:grid-cols-12">
          {blades.map((blade, index) => {
            const product = products[index];
            if (!product) return null;
            return (
              <li key={blade.slug} className={blade.className}>
                <Link href={`/products/${blade.slug}`} className="group block">
                  <div className="relative h-64 overflow-hidden rounded-md border border-line bg-white md:h-80">
                    <Image src={getImageUrl(blade.image.path)} alt="" fill sizes="(min-width: 768px) 40vw, 100vw" className={cn("transition-transform duration-250 ease-out group-hover:scale-[1.03]", blade.fit)} />
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-4">
                    <h3 className="heading text-lg">{product.name.replace(" Wiper", "")}</h3>
                    <Price price={product.price} from={product.hasPriceRange} className="shrink-0" />
                  </div>
                  <p className="text-[0.9375rem] text-soft">{blade.line}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
