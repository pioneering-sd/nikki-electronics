import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { CartProvider } from "@/components/cart/cart-provider";
import { Analytics } from "@/components/consent/analytics";
import { ConsentBanner } from "@/components/consent/consent-banner";
import { CountrySuggestion } from "@/components/currency/country-suggestion";
import { CurrencyProvider } from "@/components/currency/currency-provider";
import { pricePendingScript } from "@/components/currency/storage-key";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SkipLinks } from "@/components/layout/skip-links";
import { JsonLd } from "@/components/seo-json-ld";
import { SupportButton } from "@/components/support/support-button";
import { Toaster } from "@/components/ui/toast";
import { siteConfig } from "@/config/site";
import { organizationJsonLd } from "@/lib/seo/json-ld";
import { allowIndexing, getSiteUrl } from "@/lib/seo/site-url";
import "./globals.css";

// Archivo fixed at 115% width with weights 600 to 700, the only range headings
// use. The full variable file is four times larger and slows the first paint.
const archivo = localFont({ src: "../assets/fonts/Archivo-Expanded-Variable.woff2", weight: "600 700", variable: "--font-archivo" });
const plexSans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-sans" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400"], variable: "--font-plex-mono", preload: false });

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: { default: `${siteConfig.brandName} | LED lighting, wiper blades and floor mats`, template: `%s | ${siteConfig.brandName}` },
  description: siteConfig.description,
  applicationName: siteConfig.brandName,
  // Previews stay out of search results until launch. Crawlers may still fetch
  // pages, so link previews keep working.
  robots: allowIndexing ? { index: true, follow: true } : { index: false, follow: false },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#0a0a0a", colorScheme: "light" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${plexSans.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: pricePendingScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <JsonLd data={organizationJsonLd()} />
        <SkipLinks />
        <CurrencyProvider>
          <CartProvider>
            <SiteHeader />
            <main id="main" className="flex-1">{children}</main>
            <SiteFooter />
            <CartDrawer />
            <SupportButton />
            <ConsentBanner />
            <CountrySuggestion />
          </CartProvider>
        </CurrencyProvider>
        <Toaster />
        <Analytics />
      </body>
    </html>
  );
}
