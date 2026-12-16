import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/** `on-dark` and `on-light` set the same variables, so the last one given wins. */
const twMerge = extendTailwindMerge<"surface">({
  extend: { classGroups: { surface: ["on-dark", "on-light"] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
