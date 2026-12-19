"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { WhatsAppButton } from "@/components/brand/whatsapp-button";
import { MAX_QUANTITY, useCart } from "@/components/cart/cart-provider";
import { useCurrency } from "@/components/currency/currency-provider";
import { Price } from "@/components/currency/price";
import { ProductActions } from "@/components/saved/product-actions";
import { Button } from "@/components/ui/button";
import { Quantity } from "@/components/ui/quantity";
import type { Product } from "@/lib/data/types";
import { cn } from "@/lib/utils";
import { choose, findVariant, initialSelection, optionStates, selectionLabel, type Selection } from "@/lib/variants";
import { NotifyForm } from "./notify-form";
import { VariantPicker } from "./variant-picker";

const noop = () => () => {};

/** Opens the option named in the address, as links from the shopping feed do. Read in the browser so the page stays static. */
function useLinkedVariant(product: Product): Selection | null {
  const id = useSyncExternalStore(noop, () => new URLSearchParams(window.location.search).get("variant"), () => null);
  return (id && product.variants.find((variant) => variant.id === id)?.options) || null;
}

export function BuyBox({ product }: { product: Product }) {
  const { add, lines } = useCart();
  const { country } = useCurrency();
  const [chosen, setSelection] = useState<Selection | null>(null);
  const linked = useLinkedVariant(product);
  const selection = chosen ?? linked ?? initialSelection(product);
  const [quantity, setQuantity] = useState(1);
  const [barVisible, setBarVisible] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);

  const variant = findVariant(product, selection) ?? product.variants[0];
  const label = selectionLabel(product, selection);
  const inCart = lines.find((line) => line.variantId === variant.id)?.quantity ?? 0;

  useEffect(() => {
    const element = actionsRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setBarVisible(!entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Lifts the support button above the bar. See support-button.tsx.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-buy-bar", barVisible);
    return () => document.documentElement.removeAttribute("data-buy-bar");
  }, [barVisible]);

  const addToCart = () =>
    add({
      variantId: variant.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      sku: variant.sku,
      optionLabel: label,
      category: product.category,
      categoryName: product.categoryName,
      image: product.image,
      price: variant.price,
      quantity,
    });

  const addLabel = variant.inStock ? "Add to cart" : "Out of stock";

  return (
    <div id="product-information" tabIndex={-1} className="scroll-mt-40 outline-none">
      <p className="label text-soft">{product.brand}</p>
      <h1 className="display mt-3 text-[2rem] md:text-[2.625rem]">{product.name}</h1>
      {variant.sku && <p className="label mt-3 break-all text-soft" aria-live="polite">SKU {variant.sku}</p>}
      <div className="mt-5 flex items-baseline gap-4">
        <Price price={variant.price} className="text-[1.75rem] font-medium" />
        <p className={cn("flex items-center gap-2 text-sm", variant.inStock ? "text-soft" : "text-danger")}>
          <span aria-hidden className={cn("size-2 rounded-full", variant.inStock ? "bg-ink" : "border border-danger")} />
          {variant.inStock ? "In stock" : "Out of stock"}
        </p>
      </div>
      {variant.leadTimeNote && <p className="mt-2 text-sm text-soft">{variant.leadTimeNote}</p>}
      <p className="mt-5 max-w-lg text-soft">{product.description}</p>

      <div className="mt-7 border-t border-line pt-7">
        {product.options.length > 0 && (
          <VariantPicker
            states={optionStates(product, selection)}
            selection={selection}
            onChoose={(name, value) => setSelection(choose(product, selection, name, value))}
          />
        )}
        <div ref={actionsRef} className={cn("flex flex-wrap gap-3", product.options.length > 0 && "mt-7")}>
          <Quantity size="lg" value={quantity} max={MAX_QUANTITY} onChange={setQuantity} label="Quantity" />
          <Button size="lg" onClick={addToCart} disabled={!variant.inStock} className="min-w-44 flex-1">{addLabel}</Button>
          <WhatsAppButton className="w-full" message={`Hello, I have a question about ${product.name}${variant.sku && ` (${variant.sku})`}${label ? `, ${label}` : ""}.`} />
        </div>
        {inCart > 0 && <p aria-live="polite" className="mt-2.5 text-sm text-soft">({inCart} in cart)</p>}
        {!variant.inStock && <NotifyForm key={variant.id} slug={product.slug} variantId={variant.id} label={label} />}
      </div>
      <ProductActions slug={product.slug} name={product.name} />

      <dl className="mt-7 grid grid-cols-[6rem_1fr] gap-y-2.5 border-t border-line pt-6 text-[0.9375rem]">
        {product.warranty && <><dt className="text-soft">Warranty</dt><dd>{product.warranty}, against manufacturing faults</dd></>}
        <dt className="text-soft">Ships to</dt><dd className="price">{country.name}</dd>
      </dl>

      <div
        inert={!barVisible}
        className={cn(
          "fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t border-line bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 transition-transform duration-200 lg:hidden",
          !barVisible && "translate-y-full",
        )}
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-soft">{label || product.name}</p>
          <Price price={variant.price} className="text-lg font-medium" />
        </div>
        <Button onClick={addToCart} disabled={!variant.inStock} className="h-12 px-6">{addLabel}</Button>
      </div>
    </div>
  );
}
