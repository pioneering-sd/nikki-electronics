"use client";

import { ButtonLink } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CartLineItem } from "./cart-line-item";
import { useCart } from "./cart-provider";
import { OrderSummary } from "./order-summary";

export function CartPage({ unserved }: { unserved: string[] }) {
  const { lines, ready } = useCart();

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
      <OrderSummary unserved={unserved} />
    </div>
  );
}
