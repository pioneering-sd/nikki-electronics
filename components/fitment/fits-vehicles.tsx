import Link from "next/link";
import type { Vehicle } from "@/lib/content/types";
import { fitmentHref } from "@/lib/fitment";

export function FitsVehicles({ vehicles, total }: { vehicles: Vehicle[]; total: number }) {
  const rest = total - vehicles.length;
  return (
    <>
      {vehicles.some(({ isSample }) => isSample) && <p className="label mb-3 text-soft">Sample vehicles, not real cars</p>}
      <ul className="grid gap-x-8 border-t border-line sm:grid-cols-2">
        {vehicles.map(({ make, model, yearFrom, yearTo }) => (
          <li key={`${make} ${model} ${yearFrom}`} className="border-b border-line">
            <Link href={fitmentHref(make, model, yearTo)} className="flex min-h-11 items-center justify-between gap-3 text-[0.9375rem] hover:underline">
              <span>{make} {model}</span><span className="shrink-0 tabular-nums text-soft">{yearFrom} to {yearTo}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[0.9375rem] text-soft">
        {rest > 0 && `And ${rest} more. `}Always confirm fitment for your vehicle. <Link href="/fitment" className="link text-fg">Check another car</Link>
      </p>
    </>
  );
}
