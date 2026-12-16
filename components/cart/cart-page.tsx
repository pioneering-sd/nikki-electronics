"use client";

import { PriceTotal } from "@/components/currency/price";
import { useCurrency } from "@/components/currency/currency-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { CartLineItem } from "./cart-line-item";
import { useCart } from "./cart-provider";

export function CartPage() {
  const { lines, count, ready } = useCart();
  const { country } = useCurrency();

  if (!ready) {
    return (
      <div className="space-y-4" role="status" aria-label="Loading cart">
        <Skeleton className="h-32" /><Skeleton className="h-32" />
      </div>
    );
  }
  if (lines.length === 0) {
    return (
      <div className="border border-line bg-white px-6 py-16 md:px-12 md:py-24">
        <h2 className="heading text-2xl">Your cart is empty.</h2>
        <p className="mt-3 max-w-md text-soft">Search by bulb socket or blade length to find the part that fits.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <ButtonLink href="/products" variant="ink">Shop all products</ButtonLink>
          <ButtonLink href="/collections/best-sellers" variant="outline">Best sellers</ButtonLink>
        </div>
      </div>
    );
  }
  return (
    <div className="grid items-start gap-x-14 gap-y-10 lg:grid-cols-12">
      <ul className="divide-y divide-line border-y border-line-strong lg:col-span-8">
        {lines.map((line) => <CartLineItem key={line.variantId} line={line} roomy />)}
      </ul>
      <section aria-labelledby="summary-title" className="rounded-md border border-line bg-white p-6 lg:sticky lg:top-40 lg:col-span-4">
        <h2 id="summary-title" className="heading text-xl">Summary</h2>
        <dl className="mt-5 grid grid-cols-[1fr_auto] gap-y-3">
          <dt className="text-soft">Items</dt><dd className="text-right tabular-nums">{count}</dd>
          <dt className="text-soft">Ship to</dt><dd className="text-right">{country.name}</dd>
          <dt className="text-soft">Shipping</dt><dd className="text-right">At checkout</dd>
          <dt className="mt-2 border-t border-line pt-4 font-medium">Subtotal</dt>
          <dd className="mt-2 border-t border-line pt-4 text-right"><PriceTotal lines={lines} className="text-xl font-medium" /></dd>
        </dl>
        <p className="mt-2 text-sm text-soft">In {country.currency}. Duties and taxes are not included.</p>
        <Button size="lg" className="mt-6 w-full" onClick={() => toast("Checkout: available soon")}>Checkout</Button>
        <ButtonLink href="/products" variant="plain" className="mt-2 w-full">Continue shopping</ButtonLink>
      </section>
    </div>
  );
}
