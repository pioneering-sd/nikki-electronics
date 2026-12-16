import Image from "next/image";
import goldLogo from "@/public/brand/diode-logo-gold.png";
import whiteSymbol from "@/public/brand/diode-symbol-white.png";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/** Primary gold logo. Only ever used on dark surfaces. */
export function GoldLogo({ className, sizes = "180px", priority = false }: { className?: string; sizes?: string; priority?: boolean }) {
  return (
    <Image
      src={goldLogo}
      alt={`${siteConfig.brandName} ${siteConfig.tagline}`}
      sizes={sizes}
      loading={priority ? "eager" : "lazy"}
      className={cn("h-auto w-40", className)}
    />
  );
}

/** Monochrome line symbol for watermarks and placeholders. Decorative. */
export function WhiteSymbol({ className, sizes = "400px" }: { className?: string; sizes?: string }) {
  return <Image src={whiteSymbol} alt="" aria-hidden sizes={sizes} className={cn("h-auto w-full", className)} />;
}
