import Link from "next/link";
import { GoldLogo, WhiteSymbol } from "@/components/brand/logo";
import { SocialLinks } from "@/components/brand/social-icons";
import { WhatsAppButton } from "@/components/brand/whatsapp-button";
import { CountrySelector } from "@/components/currency/country-selector";
import { CookieSettingsButton } from "@/components/consent/consent-banner";
import { footerNav, policyNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  const { email, address } = siteConfig.contact;
  return (
    <footer className="on-dark relative overflow-hidden bg-ink">
      <WhiteSymbol sizes="900px" className="pointer-events-none absolute -bottom-16 -right-24 w-[56rem] max-w-none opacity-[0.035]" />
      <div className="container-site relative">
        <div className="grid gap-x-8 gap-y-12 py-14 md:py-20 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <GoldLogo className="w-52" sizes="208px" />
            <p className="mt-6 max-w-xs text-soft">
              Lighting, wiper blades, floor mats and accessories from {siteConfig.companyName}.
            </p>
            <SocialLinks className="mt-6" />
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:col-span-5">
            {footerNav.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h2 className="heading text-base">{group.title}</h2>
                <ul className="mt-3">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="inline-flex min-h-9 items-center text-[0.9375rem] text-soft transition-colors hover:text-white">{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <div className="lg:col-span-3">
            <h2 className="heading text-base">Talk to us</h2>
            <p className="mt-3 text-[0.9375rem] text-soft">
              Not sure about a socket or a wiper arm? Send a photo of the old part.
            </p>
            <WhatsAppButton size="md" label="Chat on WhatsApp" message="Hello, I need help finding a part." className="mt-5" />
            <p className="mt-5 text-[0.9375rem] text-soft">
              {email ? <a href={`mailto:${email}`} className="link">{email}</a> : "Email address to follow"}
              <br />
              {address || "Office address to follow"}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-5 border-t border-line py-7 text-sm text-soft md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {siteConfig.companyName}</p>
          <ul className="flex flex-wrap gap-x-6">
            {policyNav.map((link) => (
              <li key={link.href}><Link href={link.href} className="inline-flex min-h-9 items-center transition-colors hover:text-white">{link.label}</Link></li>
            ))}
            <li><CookieSettingsButton className="inline-flex min-h-9 items-center transition-colors hover:text-white" /></li>
          </ul>
          <CountrySelector align="start" className="min-h-11 self-start rounded-md border border-line-strong px-4 md:self-auto" />
        </div>
      </div>
    </footer>
  );
}
