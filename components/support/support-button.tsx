"use client";

import { Mail, MessageCircle, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/brand/social-icons";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { siteConfig } from "@/config/site";

const teams = siteConfig.departments.filter(({ id }) => id === "sales" || id === "support");

/** Bottom right, above the mobile add-to-cart bar. Hidden until a WhatsApp number is set in config/site.ts. */
export function SupportButton() {
  if (!teams.some(({ whatsapp }) => whatsapp)) return null;
  const row = "flex min-h-11 items-center gap-3 rounded-md px-3 text-[0.9375rem] transition-colors hover:bg-steel";
  return (
    <Popover>
      <PopoverTrigger
        aria-label="Talk to us"
        className="on-dark group fixed bottom-5 right-4 z-35 grid size-14 place-items-center rounded-full border border-line-strong bg-ink text-gold shadow-lg transition-[bottom] in-data-buy-bar:max-lg:bottom-24 in-data-consent-open:hidden md:right-6"
      >
        <MessageCircle className="size-6 group-data-[state=open]:hidden" aria-hidden />
        <X className="hidden size-6 group-data-[state=open]:block" aria-hidden />
      </PopoverTrigger>
      <PopoverContent side="top" className="on-dark w-72 border-line-strong bg-graphite p-3" aria-label="Talk to us">
        {teams.filter(({ whatsapp, email }) => whatsapp || email).map((team) => (
          <div key={team.id} className="border-b border-line py-2 last:border-0">
            <p className="px-3 pt-1 font-medium">{team.name}</p>
            <p className="px-3 pb-1 text-sm text-soft">{team.about}</p>
            {team.whatsapp && <a href={`https://wa.me/${team.whatsapp}`} target="_blank" rel="noreferrer" className={row}><WhatsAppIcon className="size-4.5" /> WhatsApp</a>}
            {team.email && <a href={`mailto:${team.email}`} className={row}><Mail className="size-4.5" aria-hidden /> {team.email}</a>}
          </div>
        ))}
      </PopoverContent>
    </Popover>
  );
}
