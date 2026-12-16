"use client";

import { PriceTotal } from "@/components/currency/price";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog, SheetContent } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { CartLineItem } from "./cart-line-item";
import { useCart } from "./cart-provider";

export function CartDrawer() {
  const { lines, count, isOpen, setOpen } = useCart();
  const close = () => setOpen(false);
  const isEmpty = lines.length === 0;

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <SheetContent
        side="right"
        title={isEmpty ? "Cart" : `Cart (${count})`}
        footer={
          isEmpty ? undefined : (
            <>
              <div className="flex items-baseline justify-between">
                <span>Subtotal</span>
                <PriceTotal lines={lines} className="text-xl font-medium" />
              </div>
              <p className="mt-1 text-sm text-soft">Shipping and duties are worked out at checkout.</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <ButtonLink href="/cart" variant="outline" onClick={close}>View cart</ButtonLink>
                <Button onClick={() => toast("Checkout: available soon")}>Checkout</Button>
              </div>
            </>
          )
        }
      >
        {isEmpty ? (
          <div className="px-5 py-10">
            <p className="heading text-xl">Nothing in here yet.</p>
            <p className="mt-2 text-soft">Find a bulb by socket or a wiper by length, and it will show up here.</p>
            <ButtonLink href="/products" variant="ink" className="mt-6" onClick={close}>Shop all products</ButtonLink>
          </div>
        ) : (
          <ul className="divide-y divide-line px-5">
            {lines.map((line) => <CartLineItem key={line.variantId} line={line} />)}
          </ul>
        )}
      </SheetContent>
    </Dialog>
  );
}
