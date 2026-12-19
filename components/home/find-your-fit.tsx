"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { VehiclePicker } from "@/components/fitment/vehicle-picker";
import { AdapterDialog } from "@/components/product/adapter-dialog";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";

type BulbUse = "led-headlights" | "fog-lights";

interface FindYourFitProps {
  sockets: Record<BulbUse, string[]>;
  lengths: string[];
  adapters: string[];
  /** False while there are no vehicles on file. */
  hasVehicles: boolean;
}

/** Sends the customer to a listing that is already filtered. */
export function FindYourFit({ sockets, lengths, adapters, hasVehicles }: FindYourFitProps) {
  const router = useRouter();
  const [use, setUse] = useState<BulbUse>("led-headlights");

  const onBulb = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    router.push(`/collections/${use}?size=${encodeURIComponent(String(data.get("socket")))}`);
  };
  const onWiper = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const adapter = data.get("adapter");
    router.push(`/collections/wiper-blades?size=${data.get("length")}${adapter ? `&adapter=${adapter}` : ""}`);
  };

  return (
    <section aria-labelledby="fit-title" className="on-dark border-y border-line bg-ink">
      <div className="container-site py-12 md:py-16">
        <h2 id="fit-title" className="display text-[2rem] md:text-[2.75rem]">Find your fit</h2>
        {hasVehicles && (
          <div className="mt-8 rounded-md border border-line-strong bg-graphite p-5 md:p-7">
            <h3 className="heading mb-5 text-lg">By car</h3>
            <VehiclePicker />
          </div>
        )}
        <div className="mt-4 grid gap-px overflow-hidden rounded-md border border-line-strong bg-line-strong lg:grid-cols-2">
          <form onSubmit={onBulb} className="bg-graphite p-5 md:p-7">
            <h3 className="heading text-lg">Bulb, by socket</h3>
            <p className="mt-1 text-[0.9375rem] text-soft">The code is printed on the base of your old bulb.</p>
            <div className="mt-5 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <label className="text-sm"><span className="mb-1.5 block text-soft">Where it goes</span>
                <Select name="use" value={use} onChange={(event) => setUse(event.target.value as BulbUse)}><option value="led-headlights">Headlight</option><option value="fog-lights">Fog light</option></Select>
              </label>
              <label className="text-sm"><span className="mb-1.5 block text-soft">Socket</span>
                <Select key={use} name="socket" defaultValue={sockets[use].includes("H4") ? "H4" : undefined}>{sockets[use].map((socket) => <option key={socket}>{socket}</option>)}</Select>
              </label>
              <Button type="submit" className="h-12">Show bulbs</Button>
            </div>
          </form>
          <form onSubmit={onWiper} className="bg-graphite p-5 md:p-7">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h3 className="heading text-lg">Wiper, by length</h3>
              <AdapterDialog />
            </div>
            <p className="mt-1 text-[0.9375rem] text-soft">Measure each blade. Left and right often differ.</p>
            <div className="mt-5 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <label className="text-sm"><span className="mb-1.5 block text-soft">Length</span>
                <Select name="length" defaultValue="22">{lengths.map((length) => <option key={length} value={length.replace('"', "")}>{length}</option>)}</Select>
              </label>
              <label className="text-sm"><span className="mb-1.5 block text-soft">Adapter</span>
                <Select name="adapter"><option value="">Not sure yet</option>{adapters.map((adapter) => <option key={adapter}>{adapter}</option>)}</Select>
              </label>
              <Button type="submit" className="h-12">Show blades</Button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
