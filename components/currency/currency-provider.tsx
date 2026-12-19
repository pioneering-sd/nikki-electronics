"use client";

import { createContext, use, useCallback, useLayoutEffect, useMemo, type ReactNode } from "react";
import { DEFAULT_COUNTRY, findCountry, type Country } from "@/lib/currency/countries";
import { convert, formatAmount } from "@/lib/currency/format";
import type { Money } from "@/lib/currency/money";
import { createPersistentStore, useHydrated } from "@/lib/persistent-store";
import { COUNTRY_STORAGE_KEY } from "./storage-key";

interface CurrencyContextValue {
  country: Country;
  setCountry: (code: string) => void;
  /** Converted amount as a number, for sums. */
  amount: (money: Money) => number;
  /** Converted and formatted. */
  format: (money: Money, options?: { whole?: boolean }) => string;
  /** Formats a number that is already in the selected currency. */
  formatLocal: (value: number) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

const countryStore = createPersistentStore<string>(COUNTRY_STORAGE_KEY, DEFAULT_COUNTRY.code, (raw) => raw);

/** Whether the visitor chose a country themselves. Browser only. */
export const hasChosenCountry = countryStore.isSaved;

/**
 * The only place that knows where prices come from. To move to live rates or
 * fixed per-country prices, change `convert` in lib/currency/format.ts or the
 * values below. Pages only ever render <Price />.
 */
export function CurrencyProvider({ children }: { children: ReactNode }) {
  const code = countryStore.useStore();
  const hydrated = useHydrated();

  useLayoutEffect(() => {
    if (hydrated) document.documentElement.removeAttribute("data-price-pending");
  }, [hydrated]);

  const setCountry = useCallback((next: string) => countryStore.set(next), []);

  const value = useMemo<CurrencyContextValue>(() => {
    const country = findCountry(code);
    return {
      country,
      setCountry,
      amount: (money) => convert(money, country),
      format: (money, options) => formatAmount(convert(money, country), country.currency, options?.whole),
      formatLocal: (local) => formatAmount(local, country.currency),
    };
  }, [code, setCountry]);

  return <CurrencyContext value={value}>{children}</CurrencyContext>;
}

export function useCurrency() {
  const context = use(CurrencyContext);
  if (!context) throw new Error("useCurrency must be used inside CurrencyProvider");
  return context;
}
