"use client";

import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import { CloseButton, Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { getImageUrl } from "@/lib/data/images";
import type { CategorySlug, ProductImage } from "@/lib/data/types";
import { cn } from "@/lib/utils";
import { ProductVisual } from "./product-visual";

interface ProductGalleryProps {
  images: ProductImage[];
  category: CategorySlug;
  categoryName: string;
  productName: string;
}

/** Wide photos are shown whole in the main well instead of being cropped square. */
const isWide = (image: ProductImage) => image.fit === "cover" && image.width / image.height > 1.6;

const arrow = "grid size-11 place-items-center rounded-md border border-line-strong bg-white text-ink transition-colors hover:border-ink";

export function ProductGallery({ images, category, categoryName, productName }: ProductGalleryProps) {
  const [index, setIndex] = useState(0);
  const zoomRef = useRef<HTMLDivElement>(null);
  const current = images[index];

  if (!current) {
    return (
      <div className="relative aspect-[4/3] overflow-hidden rounded-md md:aspect-square">
        <ProductVisual image={null} category={category} categoryName={categoryName} sizes="50vw" />
        <p className="label absolute bottom-3 right-3.5 text-muted-dark">Product photo to follow</p>
      </div>
    );
  }

  const step = (delta: number) => setIndex((index + delta + images.length) % images.length);
  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== "mouse" || !zoomRef.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    zoomRef.current.style.transformOrigin = `${((event.clientX - box.left) / box.width) * 100}% ${((event.clientY - box.top) / box.height) * 100}%`;
  };

  return (
    <Dialog>
      <div className="flex flex-col gap-3 md:flex-row-reverse md:items-start">
        <div className="relative min-w-0 flex-1">
          <DialogTrigger asChild>
            <button type="button" onPointerMove={onPointerMove} aria-label={`Enlarge image: ${current.alt}`} className="group relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-md border border-line bg-white">
              <div ref={zoomRef} className="absolute inset-0 transition-transform duration-250 ease-out group-hover:[@media(hover:hover)]:scale-[1.8]">
                <ProductVisual key={current.path} image={current} className={isWide(current) ? "object-contain p-0" : undefined} category={category} categoryName={categoryName} sizes="(min-width: 1024px) 720px, 100vw" eager />
              </div>
              <span className="absolute bottom-3 right-3 grid size-10 place-items-center rounded-md border border-line bg-white text-ink transition-opacity group-hover:opacity-0">
                <Maximize2 className="size-4" aria-hidden />
              </span>
            </button>
          </DialogTrigger>
        </div>
        {images.length > 1 && (
          <ul className="flex gap-2 overflow-x-auto p-0.5 scrollbar-none md:w-20 md:flex-col">
            {images.map((image, position) => (
              <li key={image.path} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setIndex(position)}
                  aria-label={`Show image ${position + 1} of ${images.length}`}
                  aria-current={position === index}
                  className={cn(
                    "relative block aspect-square w-17 overflow-hidden rounded-md border bg-white transition-colors md:w-full",
                    position === index ? "border-ink ring-1 ring-ink" : "border-line hover:border-line-strong",
                  )}
                >
                  <ProductVisual image={image} category={category} categoryName={categoryName} sizes="80px" compact />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <DialogContent aria-describedby={undefined} className="flex h-[92dvh] max-w-6xl flex-col overflow-hidden" onKeyDown={(event) => {
        if (event.key === "ArrowRight") step(1);
        if (event.key === "ArrowLeft") step(-1);
      }}>
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line pl-5 pr-2.5">
          <DialogTitle className="heading truncate">{productName}</DialogTitle>
          <CloseButton />
        </div>
        <div className="relative min-h-0 flex-1 overflow-auto bg-white">
          <Image key={current.path} src={getImageUrl(current.path)} alt={current.alt} fill sizes="100vw" className="object-contain p-4" />
        </div>
        <div className="flex h-18 shrink-0 items-center justify-between border-t border-line px-4">
          <button type="button" aria-label="Previous image" onClick={() => step(-1)} className={arrow}><ChevronLeft className="size-5" aria-hidden /></button>
          <p className="text-sm text-soft tabular-nums">{index + 1} of {images.length}</p>
          <button type="button" aria-label="Next image" onClick={() => step(1)} className={arrow}><ChevronRight className="size-5" aria-hidden /></button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
