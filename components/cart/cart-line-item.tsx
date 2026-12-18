"use client";

import Link from "next/link";
import { Price } from "@/components/currency/price";
import { ProductVisual } from "@/components/product/product-visual";
import { Quantity } from "@/components/ui/quantity";
import { cn } from "@/lib/utils";
import { MAX_QUANTITY, useCart, type CartLine } from "./cart-provider";

export function CartLineItem({ line, roomy = false }: { line: CartLine; roomy?: boolean }) {
  const { setQuantity, remove, setOpen } = useCart();
  return (
    <li className={cn("flex gap-4 py-5", roomy && "md:gap-6 md:py-7")}>
      <div className={cn("relative aspect-square w-22 shrink-0 self-start overflow-hidden rounded-md border border-line bg-white", roomy && "md:w-32")}>
        <ProductVisual image={line.image} category={line.category} categoryName={line.categoryName} sizes="128px" compact />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <Link href={`/products/${line.slug}`} onClick={() => setOpen(false)} className={cn("block font-medium leading-snug hover:underline", roomy && "md:text-lg")}>
              {line.name}
            </Link>
            {line.optionLabel && <p className="mt-1 text-sm text-soft">{line.optionLabel}</p>}
            {line.sku && <p className="label mt-1 break-all text-soft">{line.sku}</p>}
          </div>
          <Price price={line.price} quantity={line.quantity} className={cn("shrink-0 font-medium", roomy && "md:text-lg")} />
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <Quantity value={line.quantity} max={MAX_QUANTITY} label={`Quantity of ${line.name}`} onChange={(quantity) => setQuantity(line.variantId, quantity)} />
          <button type="button" onClick={() => remove(line.variantId)} className="link -mr-1 min-h-11 px-1 text-sm text-soft hover:text-fg" aria-label={`Remove ${line.name}`}>
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
