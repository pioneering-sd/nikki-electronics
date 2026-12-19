"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { CategoryArt } from "@/components/art/category-art";
import { HeadlampDiagram } from "@/components/art/headlamp-diagram";
import { ButtonLink } from "@/components/ui/button";
import { homeWiperImages } from "@/lib/data/adapters";
import type { Banner } from "@/lib/content/types";
import { getImageUrl } from "@/lib/data/images";
import { cn } from "@/lib/utils";

interface Slide {
  /** Read out by screen readers, not shown. */
  name: string;
  title: string;
  body: string;
  cta: { label: string; href: string } | null;
  panel: string;
  visual: ReactNode;
}

/** Shown until a banner is active in the banners table. */
const builtIn: Slide[] = [
  {
    name: "Lighting",
    title: "LED bulbs built around your socket.",
    body: "H1 to 9012, with the chips set where the filament used to be.",
    cta: { label: "Shop LED headlights", href: "/collections/led-headlights" },
    panel: "bg-graphite",
    visual: <HeadlampDiagram className="absolute inset-0 size-full" />,
  },
  {
    name: "Wipers",
    title: "Silicone blades that shed the rain.",
    body: "14 to 28 inch, with six adapters that cover hook, pin, claw and slot arms. Sold singly, so you buy the two lengths your car needs.",
    cta: { label: "Shop wiper blades", href: "/collections/wiper-blades" },
    panel: "bg-white",
    visual: (
      <Image
        src={getImageUrl(homeWiperImages.beam.path)}
        alt={homeWiperImages.beam.alt}
        fill
        sizes="(min-width: 1024px) 60vw, 100vw"
        className="object-cover object-[62%_50%] [mask-image:linear-gradient(to_bottom,transparent,black_14%)]"
      />
    ),
  },
  {
    name: "Floor Mats",
    title: "Floor mats cut for your car, not for most cars.",
    body: "Molded TPE, rubber, coil and carpet. Pick the make, model and year, and the set arrives in that shape.",
    cta: { label: "Shop floor mats", href: "/collections/floor-mats" },
    panel: "bg-graphite",
    visual: (
      <div className="absolute inset-0 text-white/85">
        <CategoryArt category="floor-mats" className="absolute left-[8%] top-1/2 h-[92%] -translate-y-1/2 lg:left-[13%]" />
        <CategoryArt category="floor-mats" className="absolute left-[56%] top-1/2 h-[92%] -translate-y-1/2 -scale-x-100 opacity-45" />
      </div>
    ),
  },
];

const fromBanner = ({ title, body, cta, image }: Banner): Slide => ({
  name: title, title, body, cta, panel: "bg-graphite",
  visual: image
    ? <Image src={image} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
    : <HeadlampDiagram className="absolute inset-0 size-full" />,
});

const INTERVAL_MS = 6000;
const control = "grid size-11 place-items-center transition-colors hover:bg-steel hover:text-gold";

const reducedMotion = "(prefers-reduced-motion: reduce)";
const subscribeToMotion = (onChange: () => void) => {
  const query = window.matchMedia(reducedMotion);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/** Rotates by itself. Starts paused for visitors who ask for reduced motion. */
export function Hero({ banners }: { banners: Banner[] }) {
  const slides = banners.length > 0 ? banners.map(fromBanner) : builtIn;
  const [{ active, previous }, setPosition] = useState({ active: 0, previous: 0 });
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);
  const [keyboardInside, setKeyboardInside] = useState(false);
  const prefersStill = useSyncExternalStore(subscribeToMotion, () => window.matchMedia(reducedMotion).matches, () => false);
  const playing = choice ? choice === "play" : !prefersStill;
  const single = slides.length === 1;
  const rotating = !single && playing && !keyboardInside;

  const count = slides.length;
  const step = useCallback((delta: number) =>
    setPosition(({ active: from }) => ({ active: (from + delta + count) % count, previous: from })), [count]);

  // Keyed on `active`, so using an arrow restarts the wait.
  useEffect(() => {
    if (!rotating) return;
    const timer = setTimeout(() => step(1), INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [rotating, active, step]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured ranges"
      className="on-dark relative overflow-hidden bg-ink"
      onFocus={(event) => setKeyboardInside(event.target.matches(":focus-visible"))}
      onBlur={() => setKeyboardInside(false)}
    >
      <div className="grid" aria-live={rotating ? "off" : "polite"}>
        {slides.map((slide, index) => {
          const current = index === active;
          const waitsOnRight = (index - active + slides.length) % slides.length === 1;
          const Heading = index === 0 ? "h1" : "h2";
          return (
            <div
              key={index}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${slides.length}: ${slide.name}`}
              inert={!current}
              className={cn(
                "relative col-start-1 row-start-1 flex min-w-0 flex-col transition-transform duration-700 ease-out lg:block",
                !current && (waitsOnRight ? "translate-x-full" : "-translate-x-full"),
                !current && index !== previous && "invisible",
              )}
            >
              <div className={cn("relative h-70 overflow-hidden sm:h-96 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[58%] lg:[clip-path:polygon(13%_0,100%_0,100%_100%,0_100%)]", slide.panel)}>
                {slide.visual}
              </div>
              <div className="container-site relative lg:flex lg:min-h-[min(42rem,calc(100dvh-12rem))] lg:items-center">
                <div className="pb-12 pt-9 lg:w-[42%] lg:py-20 lg:pr-4">
                  <Heading className="display text-[2.375rem] sm:text-5xl xl:text-[3.75rem]">{slide.title}</Heading>
                  <p className="mt-5 max-w-md text-lg text-soft lg:mt-7">{slide.body}</p>
                  {slide.cta && <ButtonLink href={slide.cta.href} size="lg" className="mt-7 lg:mt-9">{slide.cta.label}</ButtonLink>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {!single && <div className="absolute right-4 top-56 flex divide-x divide-line rounded-md border border-line-strong bg-ink text-white sm:top-82 lg:bottom-6 lg:right-10 lg:top-auto">
        <button type="button" aria-label="Previous slide" onClick={() => step(-1)} className={control}><ChevronLeft className="size-5" aria-hidden /></button>
        <button type="button" aria-label={playing ? "Pause slides" : "Play slides"} onClick={() => setChoice(playing ? "pause" : "play")} className={control}>
          {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
        </button>
        <button type="button" aria-label="Next slide" onClick={() => step(1)} className={control}><ChevronRight className="size-5" aria-hidden /></button>
      </div>}
    </section>
  );
}
