import Image from "next/image";
import { CategoryArt } from "@/components/art/category-art";
import { WhiteSymbol } from "@/components/brand/logo";
import { getImageUrl } from "@/lib/data/images";
import type { CategorySlug, ProductImage } from "@/lib/data/types";
import { cn } from "@/lib/utils";

/** Branded stand-in for products without a photo. */
export function ProductPlaceholder({ category, label, className }: { category: CategorySlug; label?: string; className?: string }) {
  return (
    <div className={cn("on-dark relative size-full overflow-hidden bg-graphite", className)}>
      <WhiteSymbol className="absolute -right-[18%] top-[8%] w-[120%] max-w-none opacity-[0.07]" />
      <CategoryArt category={category} className="absolute left-1/2 top-[46%] h-[70%] -translate-x-1/2 -translate-y-1/2 text-white/80" />
      {label && <span className="label absolute bottom-3 left-3.5 text-soft">{label}</span>}
    </div>
  );
}

interface ProductVisualProps {
  image: ProductImage | null;
  category: CategorySlug;
  categoryName: string;
  sizes: string;
  eager?: boolean;
  className?: string;
  /** Hides the placeholder caption where it would be too small to read. */
  compact?: boolean;
}

/** Fills its parent well. Give the parent an aspect ratio and `relative`. */
export function ProductVisual({ image, category, categoryName, sizes, eager = false, compact = false, className }: ProductVisualProps) {
  if (!image) {
    return (
      <div role="img" aria-label={`${categoryName}, photo to follow`} className={cn("size-full", className)}>
        <ProductPlaceholder category={category} label={compact ? undefined : categoryName} />
      </div>
    );
  }
  return (
    <Image
      src={getImageUrl(image.path)}
      alt={image.alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      className={cn("bg-white", image.fit === "contain" ? cn("object-contain", compact ? "p-1" : "p-[7%]") : "object-cover", className)}
    />
  );
}
