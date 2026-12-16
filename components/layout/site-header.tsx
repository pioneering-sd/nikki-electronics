import { User } from "lucide-react";
import Link from "next/link";
import { GoldLogo } from "@/components/brand/logo";
import { CartButton } from "@/components/cart/cart-button";
import { CountrySelector } from "@/components/currency/country-selector";
import { siteConfig } from "@/config/site";
import { HeaderSearch } from "./header-search";
import { HeaderShell } from "./header-shell";
import { MainNav } from "./main-nav";
import { MobileMenu } from "./mobile-menu";

/** Company name far left, Diode logo far right. Client requirement. */
export function SiteHeader() {
  return (
    <HeaderShell>
      <div className="border-b border-line bg-graphite">
        <div className="container-site flex h-9 items-center justify-between gap-4 text-[0.8125rem]">
          <p className="truncate text-soft"><span className="hidden sm:inline">{siteConfig.announcement}</span><span className="sm:hidden">Ships internationally</span></p>
          <CountrySelector className="h-9 shrink-0" />
        </div>
      </div>
      <div className="container-site flex h-18 items-center gap-2 transition-[height] group-data-compact/header:h-15 lg:grid lg:h-21 lg:grid-cols-[1fr_minmax(0,20rem)_1fr] xl:grid-cols-[1fr_minmax(0,34rem)_1fr] lg:gap-8 lg:group-data-compact/header:h-17">
        <div className="flex items-center">
          <MobileMenu />
          <Link href="/" className="heading max-w-28 text-[1.0625rem] leading-[1.1] sm:max-w-none sm:whitespace-nowrap sm:text-xl lg:text-[1.375rem]">
            {siteConfig.companyName}
          </Link>
        </div>
        <HeaderSearch id="header-search" className="hidden lg:block" />
        <div className="ml-auto flex items-center lg:shrink-0 lg:gap-1">
          <Link href="/account/login" aria-label="Account" className="hidden size-11 place-items-center rounded-md transition-colors hover:bg-steel sm:grid">
            <User className="size-5.5" strokeWidth={1.6} aria-hidden />
          </Link>
          <CartButton />
          <Link href="/" className="ml-2 block lg:ml-5">
            <GoldLogo priority sizes="176px" className="w-29 transition-[width] sm:w-36 lg:w-40 xl:w-44 lg:group-data-compact/header:w-36" />
          </Link>
        </div>
      </div>
      <div className="container-site pb-3 group-data-compact/header:hidden lg:hidden">
        <HeaderSearch id="header-search-mobile" />
      </div>
      <MainNav />
    </HeaderShell>
  );
}
