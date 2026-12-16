"use client";

import { ShoppingBag } from "lucide-react";
import { useCart } from "./cart-provider";

export function CartButton() {
  const { count, setOpen } = useCart();
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label={count > 0 ? `Open cart, ${count} items` : "Open cart"}
      className="relative grid size-11 place-items-center rounded-md transition-colors hover:bg-steel"
    >
      <ShoppingBag className="size-5.5" strokeWidth={1.6} aria-hidden />
      {count > 0 && (
        <span className="absolute right-0.5 top-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-gold px-1 text-[0.6875rem] font-medium leading-none text-ink tabular-nums">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}
