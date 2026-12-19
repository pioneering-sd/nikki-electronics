"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { openConsentPanel, saveConsent, useConsent, useConsentPanelOpen, type Consent } from "./consent-store";

const choices = [
  { key: "necessary", name: "Necessary", body: "Cart, country and this choice. Always on." },
  { key: "analytics", name: "Analytics", body: "Counts visits, so we can see which pages help." },
  { key: "marketing", name: "Marketing", body: "Measures our ads on other sites." },
] as const;

export function ConsentBanner() {
  const consent = useConsent();
  const reopened = useConsentPanelOpen();
  const [choosing, setChoosing] = useState(false);
  const [draft, setDraft] = useState<Consent>({ analytics: false, marketing: false });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const visible = consent === null || (consent !== undefined && reopened);
  const details = choosing || reopened;

  useEffect(() => {
    document.documentElement.toggleAttribute("data-consent-open", visible);
  }, [visible]);

  useEffect(() => {
    if (!reopened) return;
    headingRef.current?.focus();
  }, [reopened]);

  if (!visible) return null;
  const current = reopened && !choosing && consent ? consent : draft;

  const decide = (next: Consent) => {
    setChoosing(false);
    saveConsent(next);
  };

  return (
    <section
      aria-labelledby="consent-title"
      className="on-light fixed inset-x-0 bottom-0 z-45 max-h-[85dvh] animate-fade-in overflow-y-auto border-t border-line-strong bg-white px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 md:inset-x-auto md:bottom-6 md:left-6 md:max-w-md md:rounded-lg md:border md:p-5"
    >
      <h2 id="consent-title" ref={headingRef} tabIndex={-1} className="heading text-base outline-none">Cookies on this site</h2>
      <p className="mt-1.5 text-sm text-soft">
        We use a few to run the shop. Others load only if you agree. <Link href="/cookies" className="link">Cookie policy</Link>
      </p>
      {details && (
        <ul className="mt-3 border-t border-line">
          {choices.map(({ key, name, body }) => (
            <li key={key} className="border-b border-line">
              <label className="flex cursor-pointer items-start gap-3 py-3">
                <input
                  type="checkbox"
                  className="mt-0.5 size-5 shrink-0 accent-ink"
                  checked={key === "necessary" || current[key]}
                  disabled={key === "necessary"}
                  onChange={(event) => {
                    if (key === "necessary") return;
                    setChoosing(true);
                    setDraft({ ...current, [key]: event.target.checked });
                  }}
                />
                <span className="text-sm"><span className="block font-medium">{name}</span><span className="text-soft">{body}</span></span>
              </label>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3.5 flex flex-wrap gap-2">
        <Button variant="ink" className="flex-1" onClick={() => decide({ analytics: true, marketing: true })}>Accept all</Button>
        <Button variant="ink" className="flex-1" onClick={() => decide({ analytics: false, marketing: false })}>Necessary only</Button>
        {details
          ? <Button variant="outline" className="w-full" onClick={() => decide(current)}>Save my choice</Button>
          : <Button variant="plain" className="h-9 w-full" onClick={() => setChoosing(true)}>Choose</Button>}
      </div>
    </section>
  );
}

export function CookieSettingsButton({ className }: { className?: string }) {
  return <button type="button" onClick={openConsentPanel} className={className}>Cookie settings</button>;
}
