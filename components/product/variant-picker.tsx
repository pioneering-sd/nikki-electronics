"use client";

import { Select } from "@/components/ui/field";
import type { OptionState, Selection } from "@/lib/variants";
import { cn } from "@/lib/utils";
import { AdapterDialog } from "./adapter-dialog";

interface VariantPickerProps {
  states: OptionState[];
  selection: Selection;
  onChoose: (name: string, value: string) => void;
}

export function VariantPicker({ states, selection, onChoose }: VariantPickerProps) {
  return (
    <div className="space-y-6">
      {states.map(({ option, values }) => {
        const selected = selection[option.name];
        const id = `option-${option.name.toLowerCase().replace(/\s/g, "-")}`;
        return (
          <div key={option.name}>
            <div className="mb-2.5 flex items-baseline justify-between gap-4">
              <p id={id} className="text-[0.9375rem]">
                <span className="font-medium">{option.name}</span>
                {option.control !== "select" && <span className="text-soft">: {selected}</span>}
              </p>
              {option.help === "adapter-chart" && (
                <AdapterDialog selected={selected} available={values.map((entry) => entry.value)} onSelect={(value) => onChoose(option.name, value)} />
              )}
            </div>
            {option.control === "select" ? (
              <Select aria-labelledby={id} value={selected} onChange={(event) => onChoose(option.name, event.target.value)} className="bg-white">
                {values.map(({ value, inStock }) => (
                  <option key={value} value={value}>{value}{inStock ? "" : " (out of stock)"}</option>
                ))}
              </Select>
            ) : (
              <div role="group" aria-labelledby={id} className="flex flex-wrap gap-2">
                {values.map(({ value, inStock }) => {
                  const active = value === selected;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onChoose(option.name, value)}
                      className={cn(
                        "flex min-h-12 min-w-15 flex-col items-center justify-center rounded-md border px-3 py-1.5 leading-tight transition-colors",
                        active ? "border-ink bg-ink text-white" : "border-line-strong bg-white hover:border-ink",
                        !inStock && !active && "border-dashed bg-transparent text-soft",
                      )}
                    >
                      <span className="flex items-center gap-2">
                        {option.swatches?.[value] && (
                          <span className="size-4 rounded-full border border-line-strong" style={{ background: option.swatches[value] }} aria-hidden />
                        )}
                        <span className={cn(!inStock && "line-through decoration-1")}>{value}</span>
                      </span>
                      {!inStock && <span className={cn("text-[0.75rem]", active ? "text-muted-dark" : "text-soft")}>Out of stock</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
