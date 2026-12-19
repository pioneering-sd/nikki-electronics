"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { fitmentHref } from "@/lib/fitment";

type Row = [make: string, model: string, from: number, to: number];
let loaded: Promise<Row[]> | undefined;
const load = () =>
  (loaded ??= fetch("/api/vehicles")
    .then((response) => (response.ok ? (response.json() as Promise<Row[]>) : Promise.reject(new Error(String(response.status)))))
    .catch((error: Error) => {
      loaded = undefined;
      throw error;
    }));

interface VehiclePickerProps {
  initial?: { make: string; model: string; year: string };
}

/** Make, then model, then year. Opens /fitment with the answer. */
export function VehiclePicker({ initial }: VehiclePickerProps) {
  const router = useRouter();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [make, setMake] = useState(initial?.make ?? "");
  const [model, setModel] = useState(initial?.model ?? "");
  const [year, setYear] = useState(initial?.year ?? "");

  useEffect(() => {
    load().then(setRows, () => setFailed(true));
  }, []);

  const makes = [...new Set((rows ?? []).map(([name]) => name))];
  const models = [...new Set((rows ?? []).filter(([name]) => name === make).map(([, name]) => name))];
  const years = [...new Set((rows ?? []).filter((row) => row[0] === make && row[1] === model)
    .flatMap(([, , from, to]) => Array.from({ length: to - from + 1 }, (_, index) => to - index)))].sort((a, b) => b - a);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (make && model && year) router.push(fitmentHref(make, model, year));
  };

  const choice = (label: string, value: string, options: (string | number)[], onChange: (value: string) => void) => (
    <label className="text-sm"><span className="mb-1.5 block text-soft">{label}</span>
      <Select required value={rows ? value : ""} disabled={options.length === 0} onChange={(event) => onChange(event.target.value)} className="disabled:opacity-60">
        <option value="" disabled>{!rows && !failed && label === "Make" ? "Loading" : "Choose"}</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </Select>
    </label>
  );

  return (
    <form onSubmit={onSubmit} aria-label="Find parts by vehicle">
      <div className="grid items-end gap-3 sm:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_auto]">
        {choice("Make", make, makes, (value) => { setMake(value); setModel(""); setYear(""); })}
        {choice("Model", model, models, (value) => { setModel(value); setYear(""); })}
        {choice("Year", year, years, setYear)}
        <Button type="submit" className="h-12 sm:col-span-3 lg:col-span-1">Show parts</Button>
      </div>
      {failed && <p role="alert" className="mt-3 text-[0.9375rem]">The vehicle list did not load. Reload the page, or search by socket or length.</p>}
    </form>
  );
}
