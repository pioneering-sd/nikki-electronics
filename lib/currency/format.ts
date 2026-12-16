import type { Country } from "./countries";
import type { Money } from "./money";
import { usdRates } from "./rates";

const formatters = new Map<string, Intl.NumberFormat>();

function formatter(currency: string, whole: boolean): Intl.NumberFormat {
  const key = `${currency}${whole}`;
  let cached = formatters.get(key);
  if (!cached) {
    // English digits and layout for every country, with lakh grouping for INR.
    const locale = currency === "INR" ? "en-IN" : "en-US";
    cached = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      ...(whole ? { maximumFractionDigits: 0, minimumFractionDigits: 0 } : {}),
    });
    formatters.set(key, cached);
  }
  return cached;
}

/** Number of decimals the currency uses: JPY 0, USD 2, KWD 3. */
export function currencyDigits(currency: string): number {
  return formatter(currency, false).resolvedOptions().maximumFractionDigits ?? 2;
}

/** Converts to the country's currency, rounded to the smallest unit it uses. */
export function convert(money: Money, country: Country): number {
  const fixed = money.fixed?.[country.code];
  if (fixed !== undefined) return fixed;
  const factor = 10 ** currencyDigits(country.currency);
  return Math.round(money.usd * (usdRates[country.currency] ?? 1) * factor) / factor;
}

export function formatAmount(amount: number, currency: string, whole = false): string {
  return formatter(currency, whole).format(amount);
}

const symbols = new Map<string, string>();

/** Short symbol for the selector, such as ₹ or $. Falls back to the code. */
export function currencySymbol(currency: string): string {
  let symbol = symbols.get(currency);
  if (symbol === undefined) {
    symbol =
      new Intl.NumberFormat("en-US", { style: "currency", currency, currencyDisplay: "narrowSymbol" })
        .formatToParts(1)
        .find((part) => part.type === "currency")?.value ?? currency;
    symbols.set(currency, symbol);
  }
  return symbol;
}
