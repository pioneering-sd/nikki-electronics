import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { VehiclePicker } from "@/components/fitment/vehicle-picker";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button";
import { fitmentPositions, getFitment, getVehicles, type Fitment } from "@/lib/content";
import { listProducts } from "@/lib/data";
import { emptyFilters, sizeKey } from "@/lib/listing";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Find Your Fit",
  description: "Choose a make, model and year to see the headlight, fog light and wiper sizes it takes, with the parts that match.",
  path: "/fitment",
});

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim().slice(0, 120) ?? "";

async function matchOf(fitment: Fitment) {
  const { collection } = fitmentPositions[fitment.position];
  const size = sizeKey(fitment.size);
  const filters = { ...emptyFilters, size: [size], adapter: fitment.adapter ? [fitment.adapter] : [] };
  const { total } = await listProducts({ collection, filters, page: 1 });
  const query = new URLSearchParams({ size, ...(fitment.adapter && { adapter: fitment.adapter }) });
  return { ...fitment, label: fitmentPositions[fitment.position].label, total, href: `/collections/${collection}?${query}` };
}

export default async function FitmentPage({ searchParams }: PageProps<"/fitment">) {
  const params = await searchParams;
  const car = { make: one(params.make), model: one(params.model), year: one(params.year) };
  const asked = Boolean(car.make && car.model && /^\d{4}$/.test(car.year));
  const [vehicles, found] = await Promise.all([getVehicles(), asked ? getFitment(car.make, car.model, Number(car.year)) : null]);
  const matches = found ? await Promise.all(found.fitments.map(matchOf)) : [];
  const groups = [
    { title: "Lighting", rows: matches.filter(({ position }) => !position.startsWith("wiper")) },
    { title: "Wipers", rows: matches.filter(({ position }) => position.startsWith("wiper")) },
  ].filter(({ rows }) => rows.length > 0);

  return (
    <div className="pb-24">
      <div className="container-site">
        <Breadcrumbs crumbs={[{ name: "Find Your Fit", href: "/fitment" }]} />
        <h1 className="display pt-4 text-[2.5rem] md:pt-8 md:text-6xl">Find your fit</h1>
        <p className="mt-5 max-w-xl text-lg text-soft">Choose your car to see which bulbs and blades it takes.</p>
      </div>
      <div className="container-site mt-9">
        {vehicles.length > 0 ? (
          <div className="on-dark rounded-md bg-ink p-5 md:p-7"><VehiclePicker key={Object.values(car).join()} initial={asked ? car : undefined} /></div>
        ) : (
          <div className="rounded-md border border-dashed border-gold-deep bg-white p-6">
            <p className="heading text-xl">The vehicle list is being prepared.</p>
            <p className="mt-2 text-soft">Until then, search by the code on your old bulb or the length of your old blade.</p>
          </div>
        )}
      </div>
      {asked && (
        <section aria-labelledby="result-title" className="container-site mt-14">
          <h2 id="result-title" className="heading text-2xl md:text-3xl">{car.make} {car.model}, {car.year}</h2>
          {found?.isSample && <p className="label mt-3 text-soft">Sample vehicle, not a real car</p>}
          {groups.length === 0 ? (
            <div className="mt-5"><p className="max-w-lg text-lg text-soft">We have no sizes on file for this car. Send us the make, model and year and we will look them up.</p>
              <ButtonLink href="/contact" variant="ink" className="mt-6">Ask us</ButtonLink></div>
          ) : (
            <div className="mt-7 grid gap-x-12 gap-y-10 lg:grid-cols-2">
              {groups.map((group) => (
                <div key={group.title}>
                  <h3 className="heading mb-3 text-lg">{group.title}</h3>
                  <ul className="border-t border-line-strong">
                    {group.rows.map((row) => (
                      <li key={`${row.position}${row.size}${row.adapter}`} className="flex min-h-20 items-center justify-between gap-4 border-b border-line py-3">
                        <div>
                          <p className="text-[0.9375rem] text-soft">{row.label}</p>
                          <p className="heading text-xl">{row.size}{row.adapter && <span className="text-base font-normal text-soft">, adapter {row.adapter}</span>}</p>
                          {row.note && <p className="text-sm text-soft">{row.note}</p>}
                        </div>
                        {row.total > 0
                          ? <Link href={row.href} className="link inline-flex min-h-11 shrink-0 items-center gap-1.5">{row.total} {row.total === 1 ? "part" : "parts"}<span className="sr-only"> for {row.label}, {row.size}</span> <ArrowRight className="size-4" aria-hidden /></Link>
                          : <span className="shrink-0 text-right text-[0.9375rem] text-soft">Not in our range</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
          <p className="mt-8 border-l-2 border-gold pl-4">Always confirm fitment for your vehicle. Trim levels and earlier repairs can change the size.</p>
        </section>
      )}
      <section className="container-site mt-16">
        <h2 className="heading text-2xl">Measure it yourself</h2>
        <div className="mt-5 flex flex-wrap gap-x-8 gap-y-2">
          <Link href="/guides/headlight-bulb-socket" className="link inline-flex min-h-11 items-center">Bulb sockets and where to read the code</Link>
          <Link href="/guides/wiper-size-and-adapter" className="link inline-flex min-h-11 items-center">Wiper lengths and adapters</Link>
        </div>
      </section>
    </div>
  );
}
