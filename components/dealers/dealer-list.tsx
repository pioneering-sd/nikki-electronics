"use client";

import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { useState, type ReactNode } from "react";
import { WhatsAppIcon } from "@/components/brand/social-icons";
import { Input, Select } from "@/components/ui/field";
import { dealerRegions, type Dealer } from "@/lib/content/types";
import { findCountry } from "@/lib/currency/countries";

const nameOf = (code: string) => findCountry(code).name;

function DealerCard({ dealer }: { dealer: Dealer }) {
  const line = "flex min-h-9 items-center gap-2.5 text-[0.9375rem]";
  const icon = "size-4 shrink-0 text-soft";
  const links: [string, string, ReactNode][] = [
    [dealer.phone, `tel:${dealer.phone.replace(/\s/g, "")}`, <Phone key="phone" className={icon} aria-hidden />],
    [dealer.whatsapp && "WhatsApp", `https://wa.me/${dealer.whatsapp}`, <WhatsAppIcon key="whatsapp" className={icon} />],
    [dealer.email, `mailto:${dealer.email}`, <Mail key="email" className={icon} aria-hidden />],
    [dealer.website.replace(/^https?:\/\//, ""), dealer.website, <Globe key="website" className={icon} aria-hidden />],
  ];
  return (
    <li className="rounded-md border border-line bg-white p-5">
      <p className="label text-soft">{dealer.type}</p>
      <h4 className="heading mt-1.5 text-lg">{dealer.name}</h4>
      <p className={`${line} mt-2 text-soft`}><MapPin className={icon} aria-hidden /> {[dealer.city, dealer.address].filter(Boolean).join(", ")}</p>
      {links.filter(([text]) => text).map(([text, href, mark]) => <a key={href} href={href} className={`${line} break-all hover:underline`}>{mark} {text}</a>)}
    </li>
  );
}

export function DealerList({ dealers }: { dealers: Dealer[] }) {
  const [text, setText] = useState("");
  const [country, setCountry] = useState("");
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = dealers.filter((dealer) => {
    const haystack = [dealer.name, dealer.type, dealer.city, dealer.address, dealer.region, nameOf(dealer.countryCode)].join(" ").toLowerCase();
    return (!country || dealer.countryCode === country) && words.every((word) => haystack.includes(word));
  });
  const countries = [...new Set(dealers.map(({ countryCode }) => countryCode))].sort((a, b) => nameOf(a).localeCompare(nameOf(b)));

  return (
    <>
      <div role="search" aria-label="Dealers" className="mt-9 grid gap-3 sm:grid-cols-[1fr_16rem]">
        <label className="text-sm"><span className="mb-1.5 block text-soft">City or name</span><Input type="search" value={text} onChange={(event) => setText(event.target.value)} className="bg-white" /></label>
        <label className="text-sm"><span className="mb-1.5 block text-soft">Country</span>
          <Select value={country} onChange={(event) => setCountry(event.target.value)} className="bg-white"><option value="">All countries</option>{countries.map((code) => <option key={code} value={code}>{nameOf(code)}</option>)}</Select>
        </label>
      </div>
      <p role="status" className="mt-4 text-soft">{shown.length === 0 ? "No dealer matches. Try a country name, or clear the search." : `${shown.length} ${shown.length === 1 ? "location" : "locations"}`}</p>
      {dealerRegions.map((region) => {
        const inRegion = shown.filter((dealer) => dealer.region === region);
        if (inRegion.length === 0) return null;
        return (
          <section key={region} aria-label={region} className="mt-10 border-t border-line-strong pt-6">
            <h2 className="heading text-2xl">{region}</h2>
            {countries.filter((code) => inRegion.some(({ countryCode }) => countryCode === code)).map((code) => (
              <div key={code} className="mt-6 grid gap-x-10 gap-y-3 lg:grid-cols-[14rem_1fr]">
                <h3 className="pt-1 font-medium">{nameOf(code)}</h3>
                <ul className="grid gap-3 md:grid-cols-2">{inRegion.filter(({ countryCode }) => countryCode === code).map((dealer) => <DealerCard key={dealer.id} dealer={dealer} />)}</ul>
              </div>
            ))}
          </section>
        );
      })}
    </>
  );
}
