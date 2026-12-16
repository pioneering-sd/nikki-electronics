"use client";

import type { ComponentProps } from "react";
import { toast } from "./toast";

/** For features that arrive after design approval. Never a dead click. */
export function SoonButton({ feature, ...props }: ComponentProps<"button"> & { feature?: string }) {
  return (
    <button
      type="button"
      onClick={() => toast(feature ? `${feature}: available soon` : "Available soon")}
      {...props}
    />
  );
}
