"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuantityProps {
  value: number;
  onChange: (value: number) => void;
  label: string;
  max?: number;
  size?: "sm" | "lg";
}

export function Quantity({ value, onChange, label, max = 99, size = "sm" }: QuantityProps) {
  const button = cn("grid h-full place-items-center text-fg transition-colors hover:bg-fg/5 disabled:opacity-35", size === "lg" ? "w-12" : "w-11");
  return (
    <div role="group" aria-label={label} className={cn("inline-flex items-center rounded-md border border-line-strong", size === "lg" ? "h-13" : "h-11")}>
      <button type="button" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)} className={button}>
        <Minus className="size-4" aria-hidden />
      </button>
      <span aria-live="polite" className="w-8 text-center tabular-nums">{value}</span>
      <button type="button" aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)} className={button}>
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}
