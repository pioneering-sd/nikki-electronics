import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { CategoryArt } from "@/components/art/category-art";
import { WhiteSymbol } from "@/components/brand/logo";
import { homeWiperImages } from "@/lib/data/adapters";
import { getImageUrl } from "@/lib/data/images";
import { cn } from "@/lib/utils";

interface TileProps {
  href: string;
  name: string;
  detail: string;
  className?: string;
  large?: boolean;
  children: ReactNode;
}

function Tile({ href, name, detail, className, large, children }: TileProps) {
  return (
    <Link href={href} className={cn("group relative flex flex-col justify-end overflow-hidden rounded-md border border-line p-5 md:p-7 lg:max-xl:p-5", className)}>
      <div className="absolute inset-0 transition-transform duration-250 ease-out group-hover:scale-[1.025]">{children}</div>
      <div className="relative flex items-end justify-between gap-4">
        <div>
          <h3 className={cn("heading", large ? "text-2xl md:text-4xl" : "text-xl md:text-2xl lg:max-xl:text-xl")}>{name}</h3>
          <p className="mt-1 text-[0.9375rem] text-soft">{detail}</p>
        </div>
        <ArrowUpRight className="size-6 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} aria-hidden />
      </div>
    </Link>
  );
}

export function CategoryTiles() {
  return (
    <section className="container-site py-16 md:py-24">
      <div className="mb-8 flex items-end justify-between gap-6 md:mb-10">
        <h2 className="display text-[2rem] md:text-[2.75rem]">Shop by category</h2>
        <Link href="/products" className="link shrink-0 pb-1.5">All products</Link>
      </div>
      <div className="grid gap-3 md:grid-cols-12 md:gap-4 lg:grid-rows-[19rem_19rem_15rem_auto]">
        <Tile large href="/collections/led-headlights" name="LED Headlights" detail="By socket, with a 1:1 halogen-size range" className="on-dark min-h-105 bg-ink md:col-span-12 lg:col-span-5 lg:row-span-2">
          <WhiteSymbol className="absolute -left-[38%] top-[12%] w-[176%] max-w-none opacity-[0.06]" sizes="900px" />
          <CategoryArt category="led-headlights" className="absolute -top-[5%] left-1/2 h-[88%] -translate-x-1/2 text-white lg:h-[86%]" />
        </Tile>
        <Tile href="/collections/wiper-blades" name="Wiper Blades" detail={'Silicone, 14" to 28"'} className="on-light min-h-72 bg-white md:col-span-12 lg:col-span-7">
          <Image src={getImageUrl(homeWiperImages.beam.path)} alt="" fill sizes="(min-width: 1024px) 760px, 100vw" className="object-contain object-top [mask-image:linear-gradient(to_bottom,transparent,black_12%)] md:left-auto! md:w-[72%]! lg:max-xl:w-[64%]! md:object-right" />
        </Tile>
        <Tile href="/collections/fog-lights" name="Fog Lights" detail="Amber, white, dual color" className="on-dark min-h-72 bg-graphite md:col-span-7 lg:col-span-4">
          <CategoryArt category="fog-lights" className="absolute -right-[14%] -top-[16%] h-[108%] lg:max-xl:h-[92%] text-white/85" />
        </Tile>
        <Tile href="/collections/floor-mats" name="Floor Mats" detail="By make and model" className="on-light min-h-72 bg-rule [--art-ground:var(--color-rule)] md:col-span-5 lg:col-span-3">
          <CategoryArt category="floor-mats" className="absolute -right-[8%] -top-[18%] h-[96%] text-ink lg:max-xl:h-[82%]" />
        </Tile>
        <Tile href="/collections/led-auto-bulbs" name="LED Auto Bulbs" detail="T25, T20, T15, T10, festoon" className="on-light min-h-60 bg-white [--art-ground:white] md:col-span-4">
          <CategoryArt category="led-auto-bulbs" className="absolute -right-[4%] -top-[6%] h-[104%] text-ink md:max-lg:-right-[24%]" />
        </Tile>
        <Tile href="/collections/projector-lenses" name="Projector Lenses" detail="Bi-LED units, mini projectors" className="on-dark min-h-60 bg-ink md:col-span-4">
          <CategoryArt category="projector-lenses" className="absolute -right-[10%] -top-[22%] h-[104%] text-white/85 md:max-lg:-right-[24%]" />
        </Tile>
        <Tile href="/collections/offroad-lights" name="Offroad Lights" detail="3 to 9 inch pods, truck headlights" className="on-dark min-h-60 bg-graphite md:col-span-4">
          <CategoryArt category="offroad-lights" className="absolute -right-[10%] -top-[22%] h-[104%] text-white/85 md:max-lg:-right-[24%]" />
        </Tile>
        <Link href="/collections/accessories" className="group flex items-center justify-between gap-6 rounded-md border border-line-strong px-5 py-6 transition-colors hover:border-ink md:col-span-12 md:px-7">
          <span className="md:flex md:items-baseline md:gap-6">
            <span className="heading block text-xl md:text-2xl">Accessories</span>
            <span className="mt-1 block text-[0.9375rem] text-soft">Decoders, relay harnesses, dust caps, wiper adapters</span>
          </span>
          <ArrowUpRight className="size-6 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} aria-hidden />
        </Link>
      </div>
    </section>
  );
}
