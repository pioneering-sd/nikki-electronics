"use client";

import type { Money } from "@/lib/currency/money";
import { cn } from "@/lib/utils";
import { useCurrency } from "./currency-provider";

interface PriceProps {
  price: Money;
  quantity?: number;
  /** Shows "From" in front, for products whose variants differ in price. */
  from?: boolean;
  /** Drops the decimals. For filter ranges, not for real prices. */
  whole?: boolean;
  className?: string;
}

/** Every price on the site is rendered by this component. */
export function Price({ price, quantity = 1, from = false, whole = false, className }: PriceProps) {
  const { amount, format, formatLocal } = useCurrency();
  return (
    <span className={cn("price", className)}>
      {from && <span className="text-[0.85em] font-normal text-soft">From </span>}
      {quantity === 1 ? format(price, { whole }) : formatLocal(amount(price) * quantity)}
    </span>
  );
}

/** Sum of several lines in the selected currency. */
export function PriceTotal({
  lines,
  className,
}: {
  lines: { price: Money; quantity: number }[];
  className?: string;
}) {
  const { amount, formatLocal } = useCurrency();
  const total = lines.reduce((sum, line) => sum + amount(line.price) * line.quantity, 0);
  return <span className={cn("price", className)}>{formatLocal(total)}</span>;
}
