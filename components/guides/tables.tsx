import Image from "next/image";
import Link from "next/link";
import { listProducts } from "@/lib/data";
import { adapterGuide } from "@/lib/data/adapters";
import { getImageUrl } from "@/lib/data/images";
import { emptyFilters } from "@/lib/listing";

const facetsOf = async (collection: string) => (await listProducts({ collection, filters: emptyFilters, page: 1 })).facets;
const head = "border-b border-line-strong py-3 pr-5 text-left font-medium";
const cell = "border-b border-line py-3 pr-5 align-top";

/** Base names are the IEC 60061 cap designations. */
const sockets = [
  { code: "H1", base: "P14.5s", beams: "Single", use: "High beam, or low beam in projector lamps" },
  { code: "H3", base: "PK22s", beams: "Single", use: "Older fog lights" },
  { code: "H4", base: "P43t", beams: "Dual", use: "Low and high beam in one bulb. Also sold as HB2 or 9003" },
  { code: "H7", base: "PX26d", beams: "Single", use: "Low beam or high beam" },
  { code: "H8", base: "PGJ19-1", beams: "Single", use: "Fog lights" },
  { code: "H9", base: "PGJ19-5", beams: "Single", use: "High beam" },
  { code: "H11", base: "PGJ19-2", beams: "Single", use: "Low beam or fog lights" },
  { code: "H13", base: "P26.4t", beams: "Dual", use: "Low and high beam in one bulb. Also sold as 9008" },
  { code: "9005", base: "P20d", beams: "Single", use: "High beam. Also sold as HB3" },
  { code: "9006", base: "P22d", beams: "Single", use: "Low beam or fog lights. Also sold as HB4" },
  { code: "9012", base: "PX22d", beams: "Single", use: "Low beam, or both beams in some projector lamps. Also sold as HIR2" },
];

export async function SocketTable() {
  const [headlights, fogLights] = await Promise.all([facetsOf("led-headlights"), facetsOf("fog-lights")]);
  const shops = [
    { label: "Headlights", collection: "led-headlights", stocked: headlights.sockets },
    { label: "Fog lights", collection: "fog-lights", stocked: fogLights.sockets },
  ];
  return (
    <div className="relative mt-7 overflow-x-auto" role="region" aria-label="Bulb sockets" tabIndex={0}>
      <table className="w-full min-w-168 border-t border-line-strong text-[0.9375rem]">
        <thead><tr>{["Code", "Base", "Beams", "Where cars use it", "Our bulbs"].map((title) => <th key={title} scope="col" className={head}>{title}</th>)}</tr></thead>
        <tbody>
          {sockets.map(({ code, base, beams, use }) => {
            const links = shops.filter(({ stocked }) => stocked.includes(code));
            return (
              <tr key={code}>
                <th scope="row" className={`${cell} heading text-left text-lg`}>{code}</th>
                <td className={`${cell} font-mono text-sm leading-6`}>{base}</td><td className={cell}>{beams}</td><td className={cell}>{use}</td>
                <td className={cell}>
                  {links.map(({ label, collection }) => <Link key={collection} href={`/collections/${collection}?size=${code}`} className="link mr-4 whitespace-nowrap">{label}<span className="sr-only"> in {code}</span></Link>)}
                  {links.length === 0 && <span className="text-soft">Not in our range</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export async function AdapterTable() {
  const { adapters } = await facetsOf("wiper-blades");
  return (
    <ul className="mt-7 border-t border-line-strong">
      {adapterGuide.map(({ type, arm, look, image }) => (
        <li key={type} className="grid grid-cols-[3rem_1fr] items-center gap-x-5 gap-y-3 border-b border-line py-5 md:grid-cols-[3.5rem_17rem_1fr_auto]">
          <span className="heading grid size-12 place-items-center rounded-md bg-gold text-lg text-ink">{type}</span>
          <div className="relative aspect-[843/180]"><Image src={getImageUrl(image)} alt={`Adapter ${type} and the arm it fits`} fill sizes="272px" className="object-contain mix-blend-multiply" /></div>
          <div className="col-span-2 md:col-span-1"><p className="font-medium">{arm}</p><p className="text-[0.9375rem] text-soft">{look}</p></div>
          {adapters.includes(type) && <Link href={`/collections/wiper-blades?adapter=${type}`} className="link col-span-2 inline-flex min-h-11 items-center md:col-span-1">Blades with {type}</Link>}
        </li>
      ))}
    </ul>
  );
}

const lengths = [[14, 350], [15, 380], [16, 400], [17, 430], [18, 450], [19, 475], [20, 500], [21, 530], [22, 550], [24, 600], [26, 650], [28, 700]];

export async function BladeLengths() {
  const stocked = (await facetsOf("wiper-blades")).lengths;
  return (
    <ul className="mt-7 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-3 md:grid-cols-4">
      {lengths.map(([inches, mm]) => {
        const body = <><span className="heading block text-xl">{inches} inch</span><span className="text-[0.9375rem] text-soft">{mm} mm</span></>;
        return (
          <li key={inches} className="bg-white">
            {stocked.includes(`${inches}"`)
              ? <Link href={`/collections/wiper-blades?size=${inches}`} className="block p-4 transition-colors hover:bg-paper"><span className="sr-only">Show blades: </span>{body}<span aria-hidden className="link mt-1 block text-sm">Show blades</span></Link>
              : <div className="p-4">{body}</div>}
          </li>
        );
      })}
    </ul>
  );
}
