"use client";

import { useState, type FormEvent } from "react";
import { useCurrency } from "@/components/currency/currency-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";
import { shippingEstimate } from "@/config/commerce";
import { usd } from "@/lib/currency/money";
import { useCart } from "./cart-provider";
import { orderNote, useDiscount } from "./order-extras";
import { QuoteDialog } from "./quote-dialog";

function DiscountField() {
  const { active, apply, clear } = useDiscount();
  const [failed, setFailed] = useState(false);
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFailed(!apply(String(new FormData(event.currentTarget).get("code"))));
  };
  if (active) {
    return (
      <p className="flex items-center justify-between gap-3 text-[0.9375rem]">
        <span><span className="font-mono">{active.code}</span>, {active.percent}% off</span>
        <button type="button" onClick={clear} className="link min-h-11 text-sm text-soft hover:text-fg">Remove code</button>
      </p>
    );
  }
  return (
    <form onSubmit={onSubmit}>
      <label htmlFor="discount" className="mb-1.5 block text-sm text-soft">Discount code</label>
      <div className="flex gap-2">
        <Input id="discount" name="code" required maxLength={40} autoComplete="off" autoCapitalize="characters" aria-invalid={failed} aria-describedby="discount-note" onChange={() => setFailed(false)} className="h-11 min-w-0 flex-1 uppercase" />
        <Button type="submit" variant="outline">Apply</Button>
      </div>
      <p id="discount-note" role="status" className="text-sm text-danger">{failed && <span className="mt-1.5 block">That code does not work.</span>}</p>
    </form>
  );
}

/** `unserved` lists the ISO codes of countries we do not ship to. */
export function OrderSummary({ unserved }: { unserved: string[] }) {
  const { lines, count } = useCart();
  const { country, amount, formatLocal } = useCurrency();
  const { active: discount } = useDiscount();
  const note = orderNote.useStore();
  const served = !unserved.includes(country.code);

  const subtotal = lines.reduce((sum, line) => sum + amount(line.price) * line.quantity, 0);
  const off = discount ? (subtotal * discount.percent) / 100 : 0;
  const { days, usd: shippingUsd } = shippingEstimate(country.code);
  const shipping = served ? amount(usd(shippingUsd)) : 0;

  return (
    <section aria-labelledby="summary-title" className="rounded-md border border-line bg-white p-6 lg:sticky lg:top-40 lg:col-span-4">
      <h2 id="summary-title" className="heading text-xl">Summary</h2>
      {!served && (
        <p role="alert" className="mt-4 rounded-md border border-danger p-4 text-[0.9375rem]">
          <span className="block font-medium text-danger">We do not ship to {country.name} yet.</span>
          You can still request a quote and we will tell you if there is a way.
        </p>
      )}
      <dl className="mt-5 grid grid-cols-[1fr_auto] gap-x-4 gap-y-3 [&_dd]:text-right">
        <dt className="text-soft">Items</dt><dd className="tabular-nums">{count}</dd>
        <dt className="text-soft">Ship to</dt><dd>{country.name}</dd>
        <dt className="text-soft">Subtotal</dt><dd className="price">{formatLocal(subtotal)}</dd>
        {discount && <><dt className="text-soft">Discount</dt><dd className="price">-{formatLocal(off)}</dd></>}
        {served && (
          <>
            <dt className="text-soft">Shipping, estimated<span className="block text-sm">{days[0]} to {days[1]} working days</span></dt>
            <dd className="price">{formatLocal(shipping)}</dd>
          </>
        )}
        <dt className="mt-2 border-t border-line pt-4 font-medium">{served ? "Estimated total" : "Total without shipping"}</dt>
        <dd className="price mt-2 border-t border-line pt-4 text-xl font-medium">{formatLocal(subtotal - off + shipping)}</dd>
      </dl>
      <p className="mt-2 text-sm text-soft">In {country.currency}. Shipping is a sample figure and can change. Duties and taxes are not included.</p>
      <div className="mt-5 border-t border-line pt-5"><DiscountField /></div>
      <div className="mt-5">
        <label htmlFor="order-note" className="mb-1.5 block text-sm text-soft">Order note</label>
        <Textarea id="order-note" value={note} maxLength={1000} onChange={(event) => orderNote.set(event.target.value)} className="min-h-20" />
      </div>
      {served && <Button size="lg" className="mt-6 w-full" onClick={() => toast("Checkout: available soon")}>Checkout</Button>}
      <QuoteDialog className={served ? "mt-2.5 w-full" : "mt-6 w-full"} />
      <ButtonLink href="/products" variant="plain" className="mt-2 w-full">Continue shopping</ButtonLink>
    </section>
  );
}
