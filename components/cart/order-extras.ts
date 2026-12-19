"use client";

import { demoDiscount } from "@/config/commerce";
import { createPersistentStore } from "@/lib/persistent-store";

/** Kept with the cart, so a reload does not lose them. */
export const orderNote = createPersistentStore<string>("diode.note", "", (raw) => raw);
const codeStore = createPersistentStore<string>("diode.discount", "", (raw) => raw);

/** Only the dummy code in config/commerce.ts works until real discounts are built. */
export function useDiscount() {
  const code = codeStore.useStore();
  return {
    active: code === demoDiscount.code ? demoDiscount : null,
    apply: (entered: string) => {
      const matches = entered.trim().toUpperCase() === demoDiscount.code;
      if (matches) codeStore.set(demoDiscount.code);
      return matches;
    },
    clear: () => codeStore.set(""),
  };
}
