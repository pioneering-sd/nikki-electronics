import Link from "next/link";
import { Price } from "@/components/currency/price";
import { ButtonLink } from "@/components/ui/button";
import { getRangeTable } from "@/lib/data";

const SOCKETS_SHOWN = 8;
const columns = "md:grid-cols-[1.3fr_0.7fr_1fr_1.9fr_0.8fr]";

export async function BulbRange() {
  const range = await getRangeTable("led-headlights");
  if (range.length === 0) return null;
  return (
    <section aria-labelledby="range-title" className="on-dark bg-ink">
      <div className="container-site py-16 md:py-28">
        <div className="grid gap-6 lg:grid-cols-12">
          <h2 id="range-title" className="display text-[2.5rem] md:text-6xl lg:col-span-7 lg:text-[4.5rem]">Headlight bulbs, side&nbsp;by&nbsp;side</h2>
          <div className="lg:col-span-4 lg:col-start-9 lg:self-end">
            <p className="text-lg text-soft">From the lowest price to the highest. Compare the numbers, then check the space behind your headlight.</p>
            <ButtonLink href="/collections/led-headlights" variant="outline" className="mt-6">All LED headlights</ButtonLink>
          </div>
        </div>
        <div className="mt-12 md:mt-16">
          <div aria-hidden className={`hidden gap-6 pb-3 text-sm text-soft md:grid ${columns}`}>
            <span>Series</span><span>Power</span><span>Voltage</span><span>Sockets</span><span className="text-right">Price</span>
          </div>
          <ul className="border-t border-line-strong">
            {range.map((row) => (
              <li key={row.slug} className="border-b border-line">
                <Link href={`/products/${row.slug}`} className={`group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1.5 py-5 transition-colors hover:bg-graphite md:py-6 ${columns}`}>
                  <span className="heading text-xl transition-colors group-hover:text-gold md:text-2xl">{row.name}</span>
                  <span className="heading text-right text-xl text-gold md:text-left md:text-2xl">{row.power}</span>
                  <span className="label text-soft">{row.voltage}</span>
                  <span className="label order-last col-span-2 text-soft md:order-none md:col-span-1">{row.sockets.slice(0, SOCKETS_SHOWN).join(" ")}{row.sockets.length > SOCKETS_SHOWN && ` +${row.sockets.length - SOCKETS_SHOWN}`}</span>
                  <span className="text-right">
                    {row.inStock ? <Price price={row.price} className="font-medium" /> : <span className="text-[0.9375rem] text-soft">Out of stock</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
