"use client";

import { ChevronLeft, ChevronRight, Maximize2, Play, ZoomIn, ZoomOut } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import { CloseButton, Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VideoPlayer } from "@/components/video/video-player";
import type { Video } from "@/lib/content/types";
import type { CategorySlug, ProductImage } from "@/lib/data/types";
import { cn } from "@/lib/utils";
import { ProductImage as Photo } from "./product-image";
import { ProductPlaceholder, ProductVisual } from "./product-visual";

interface ProductGalleryProps {
  images: ProductImage[];
  videos?: Video[];
  category: CategorySlug;
  categoryName: string;
  productName: string;
}

type Item = { key: string; image: ProductImage; video?: undefined } | { key: string; video: Video; image?: undefined };

/** Wide photos are shown whole in the main well instead of being cropped square. */
const isWide = (image: ProductImage) => image.fit === "cover" && image.width / image.height > 1.6;

const SWIPE_PX = 45;
const control = "grid size-11 place-items-center rounded-md border border-line-strong bg-white text-ink transition-colors hover:border-ink";

export function ProductGallery({ images, videos = [], category, categoryName, productName }: ProductGalleryProps) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const zoomRef = useRef<HTMLDivElement>(null);
  const swipeFrom = useRef<{ x: number; y: number } | null>(null);

  const items: Item[] = [
    ...images.map((image): Item => ({ key: image.path, image })),
    ...videos.map((video): Item => ({ key: video.id, video })),
  ];
  const current = items[index];

  if (!current) {
    return (
      <div className="relative aspect-[4/3] overflow-hidden rounded-md md:aspect-square">
        <ProductVisual image={null} category={category} categoryName={categoryName} sizes="50vw" />
        <p className="label absolute bottom-3 right-3.5 text-muted-dark">Product photo to follow</p>
      </div>
    );
  }

  const show = (next: number) => {
    setZoomed(false);
    setIndex((next + items.length) % items.length);
  };
  const step = (delta: number) => show(index + delta);
  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== "mouse" || !zoomRef.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    zoomRef.current.style.transformOrigin = `${((event.clientX - box.left) / box.width) * 100}% ${((event.clientY - box.top) / box.height) * 100}%`;
  };
  const onSwipeEnd = (event: PointerEvent) => {
    const from = swipeFrom.current;
    swipeFrom.current = null;
    if (!from || zoomed || event.pointerType === "mouse") return;
    const x = event.clientX - from.x;
    if (Math.abs(x) > SWIPE_PX && Math.abs(x) > Math.abs(event.clientY - from.y) * 1.5) step(x < 0 ? 1 : -1);
  };
  const player = (video: Video) => <VideoPlayer key={video.id} video={video} fallback={<ProductPlaceholder category={category} />} />;

  return (
    <>
      <div className="flex flex-col gap-3 md:flex-row-reverse md:items-start">
        <div className="relative min-w-0 flex-1">
          {current.video ? (
            <div className="relative aspect-square overflow-hidden rounded-md border border-line bg-ink">{!open && player(current.video)}</div>
          ) : (
            <button type="button" onClick={() => setOpen(true)} onPointerMove={onPointerMove} aria-haspopup="dialog" aria-label={`Enlarge image: ${current.image.alt}`} className="group relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-md border border-line bg-white">
              <div ref={zoomRef} className="absolute inset-0 transition-transform duration-250 ease-out group-hover:[@media(hover:hover)]:scale-[1.8]">
                <ProductVisual key={current.key} image={current.image} className={isWide(current.image) ? "object-contain p-0" : undefined} category={category} categoryName={categoryName} sizes="(min-width: 1024px) 720px, 100vw" eager />
              </div>
              <span className="absolute bottom-3 right-3 grid size-10 place-items-center rounded-md border border-line bg-white text-ink transition-opacity group-hover:opacity-0">
                <Maximize2 className="size-4" aria-hidden />
              </span>
            </button>
          )}
        </div>
        {items.length > 1 && (
          <ul className="flex gap-2 overflow-x-auto p-0.5 scrollbar-none md:max-h-[40rem] md:w-20 md:flex-col md:overflow-y-auto">
            {items.map((item, position) => (
              <li key={item.key} className="shrink-0">
                <button
                  type="button"
                  onClick={() => show(position)}
                  aria-label={item.video ? `Show video: ${item.video.title}` : `Show image ${position + 1} of ${items.length}`}
                  aria-current={position === index}
                  className={cn(
                    "relative block aspect-square w-17 overflow-hidden rounded-md border bg-white transition-colors md:w-full",
                    position === index ? "border-ink ring-1 ring-ink" : "border-line hover:border-line-strong",
                  )}
                >
                  {item.video ? (
                    <span className="grid size-full place-items-center bg-ink text-gold"><Play className="size-5 fill-current" aria-hidden /></span>
                  ) : (
                    <ProductVisual image={item.image} category={category} categoryName={categoryName} sizes="80px" compact />
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Dialog open={open} onOpenChange={(next) => { setOpen(next); setZoomed(false); }}>
        <DialogContent aria-describedby={undefined} className="flex h-[92dvh] max-w-6xl flex-col overflow-hidden" onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}>
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-line pl-5 pr-2.5">
            <DialogTitle className="heading truncate">{productName}</DialogTitle>
            <CloseButton />
          </div>
          <div
            tabIndex={zoomed ? 0 : -1}
            aria-label={zoomed ? "Enlarged image, scroll to move around" : undefined}
            className={cn("relative min-h-0 flex-1 bg-white", zoomed ? "overflow-auto" : "touch-pan-y overflow-hidden")}
            onPointerDown={(event) => { swipeFrom.current = { x: event.clientX, y: event.clientY }; }}
            onPointerUp={onSwipeEnd}
            onPointerCancel={() => { swipeFrom.current = null; }}
          >
            {current.video ? player(current.video) : (
              <div onDoubleClick={() => setZoomed(!zoomed)} className={cn("relative", zoomed ? "size-[220%]" : "size-full")}>
                <Photo key={current.key} path={current.image.path} alt={current.image.alt} fill sizes={zoomed ? "220vw" : "100vw"} draggable={false} className="object-contain p-4" />
              </div>
            )}
          </div>
          <div className="flex h-18 shrink-0 items-center justify-between border-t border-line px-4">
            <button type="button" aria-label="Previous" disabled={items.length < 2} onClick={() => step(-1)} className={cn(control, "disabled:opacity-35")}><ChevronLeft className="size-5" aria-hidden /></button>
            <div className="flex items-center gap-4">
              <p aria-live="polite" className="text-sm text-soft tabular-nums">{index + 1} / {items.length}</p>
              {!current.video && (
                <button type="button" aria-pressed={zoomed} aria-label="Zoom" onClick={() => setZoomed(!zoomed)} className={control}>{zoomed ? <ZoomOut className="size-5" aria-hidden /> : <ZoomIn className="size-5" aria-hidden />}</button>
              )}
            </div>
            <button type="button" aria-label="Next" disabled={items.length < 2} onClick={() => step(1)} className={cn(control, "disabled:opacity-35")}><ChevronRight className="size-5" aria-hidden /></button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
