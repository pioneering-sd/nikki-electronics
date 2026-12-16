"use client";

import { createContext, use, useCallback, useMemo, useState, type ReactNode } from "react";
import type { Money } from "@/lib/currency/money";
import type { CategorySlug, ProductImage } from "@/lib/data/types";
import { createPersistentStore, useHydrated } from "@/lib/persistent-store";

export interface CartLine {
  variantId: string;
  slug: string;
  name: string;
  brand: string;
  sku: string;
  /** Chosen options in words, such as `22", adapter B1`. */
  optionLabel: string;
  category: CategorySlug;
  categoryName: string;
  image: ProductImage | null;
  price: Money;
  quantity: number;
}

export const MAX_QUANTITY = 99;

interface CartContextValue {
  lines: CartLine[];
  count: number;
  ready: boolean;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  add: (line: CartLine) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  remove: (variantId: string) => void;
}

const EMPTY: CartLine[] = [];

const cartStore = createPersistentStore<CartLine[]>("diode.cart.v2", EMPTY, (raw) => {
  const parsed: unknown = JSON.parse(raw);
  return Array.isArray(parsed) ? (parsed as CartLine[]) : null;
});

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const lines = cartStore.useStore();
  const ready = useHydrated();
  const [isOpen, setOpen] = useState(false);

  const add = useCallback((line: CartLine) => {
    cartStore.set((current) => {
      const existing = current.find((entry) => entry.variantId === line.variantId);
      if (!existing) return [...current, line];
      const quantity = Math.min(MAX_QUANTITY, existing.quantity + line.quantity);
      return current.map((entry) => (entry === existing ? { ...entry, quantity } : entry));
    });
    setOpen(true);
  }, []);

  const setQuantity = useCallback((variantId: string, quantity: number) => {
    cartStore.set((current) => current.map((entry) => (entry.variantId === variantId ? { ...entry, quantity } : entry)));
  }, []);

  const remove = useCallback((variantId: string) => {
    cartStore.set((current) => current.filter((entry) => entry.variantId !== variantId));
  }, []);

  const value = useMemo(
    () => ({
      lines, ready, isOpen, setOpen, add, setQuantity, remove,
      count: lines.reduce((sum, line) => sum + line.quantity, 0),
    }),
    [lines, ready, isOpen, add, setQuantity, remove],
  );

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  const context = use(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
