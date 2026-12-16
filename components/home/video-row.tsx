import { Play } from "lucide-react";
import { ProductPlaceholder } from "@/components/product/product-visual";
import { SoonButton } from "@/components/ui/soon-button";
import type { CategorySlug } from "@/lib/data/types";
import { cn } from "@/lib/utils";

const videos: { title: string; note: string; category: CategorySlug; className: string }[] = [
  { title: "Fitting an H4 LED bulb", note: "Collar, seal, connector", category: "led-headlights", className: "w-[82vw] md:w-auto md:col-span-6" },
  { title: "Amber and white in fog", note: "Same car, same road", category: "fog-lights", className: "w-[70vw] md:w-auto md:col-span-3" },
  { title: "Changing a wiper blade", note: "Hook arm, adapter B1", category: "wiper-blades", className: "w-[70vw] md:w-auto md:col-span-3" },
];

export function VideoRow() {
  return (
    <section aria-labelledby="video-title" className="on-dark overflow-hidden bg-ink">
      <div className="container-site py-16 md:py-24">
        <h2 id="video-title" className="display text-[2rem] md:text-[2.75rem]">See it in action</h2>
        <ul className="-mx-4 mt-8 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-1 scrollbar-none md:mx-0 md:grid md:grid-cols-12 md:overflow-visible md:px-0">
          {videos.map((video) => (
            <li key={video.title} className={cn("shrink-0 snap-start", video.className)}>
              <SoonButton feature="Video" className="group relative block w-full text-left">
                <span className="relative block h-56 overflow-hidden rounded-md border border-line transition-colors group-hover:border-line-strong md:h-84">
                  <ProductPlaceholder category={video.category} />
                  <span className="absolute bottom-4 left-4 grid size-13 place-items-center rounded-full bg-gold text-ink transition-colors group-hover:bg-gold-light">
                    <Play className="ml-0.5 size-5 fill-current" aria-hidden />
                  </span>
                </span>
                <span className="heading mt-4 block text-lg"><span className="sr-only">Play video: </span>{video.title}</span>
                <span className="block text-[0.9375rem] text-soft">{video.note}</span>
              </SoonButton>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
