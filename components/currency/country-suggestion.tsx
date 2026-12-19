"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { useConsent } from "@/components/consent/consent-store";
import { Button } from "@/components/ui/button";
import { readCookie } from "@/lib/cookies";
import { countries } from "@/lib/currency/countries";
import { createPersistentStore, useHydrated } from "@/lib/persistent-store";
import { hasChosenCountry, useCurrency } from "./currency-provider";

/** Set by proxy.ts. */
const GEO_COOKIE = "diode-geo";
const dismissedStore = createPersistentStore<string>("diode.country-suggestion", "", (raw) => raw);

/** Offers the visitor's own currency. Prices change only if they press the button. */
export function CountrySuggestion() {
  const hydrated = useHydrated();
  return hydrated ? <Suggestion /> : null;
}

function Suggestion() {
  const { country, setCountry } = useCurrency();
  const dismissed = dismissedStore.useStore();
  const consent = useConsent();
  const [suggested] = useState(() => (hasChosenCountry() ? undefined : countries.find(({ code }) => code === readCookie(GEO_COOKIE))));

  // Waits for the cookie choice, so a phone never shows two panels at once.
  if (!suggested || dismissed || !consent || hasChosenCountry() || suggested.currency === country.currency) return null;
  const dismiss = () => dismissedStore.set("1");

  return (
    <div role="status" className="on-dark fixed inset-x-4 bottom-4 z-45 animate-pop-in rounded-lg border border-line-strong bg-graphite p-4 pr-13 in-data-buy-bar:max-lg:bottom-24 md:inset-x-auto md:bottom-6 md:left-6 md:max-w-sm">
      <p className="text-[0.9375rem]">Showing prices in {country.currency}. Switch to {suggested.currency} for {suggested.name}?</p>
      <div className="mt-3 flex gap-2">
        <Button className="h-10" onClick={() => { setCountry(suggested.code); dismiss(); }}>Switch to {suggested.currency}</Button>
        <Button variant="outline" className="h-10" onClick={dismiss}>Keep {country.currency}</Button>
      </div>
      <button type="button" onClick={dismiss} aria-label="Dismiss" className="absolute right-1 top-1 grid size-11 place-items-center text-soft hover:text-fg"><X className="size-4.5" aria-hidden /></button>
    </div>
  );
}
