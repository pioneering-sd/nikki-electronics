import Image from "next/image";
import { siteConfig } from "@/config/site";

/** Add shops to `marketplaces` in config/site.ts. Nothing is shown while the list is empty. */
export function Marketplaces() {
  if (siteConfig.marketplaces.length === 0) return null;
  return (
    <section aria-labelledby="shops-title" className="border-t border-line">
      <div className="container-site flex flex-wrap items-center gap-x-10 gap-y-5 py-10 md:py-14">
        <h2 id="shops-title" className="heading text-xl">Also available on</h2>
        <ul className="flex flex-wrap gap-3">
          {siteConfig.marketplaces.map(({ name, logo, url }) => (
            <li key={name}>
              <a href={url} target="_blank" rel="noreferrer" className="flex h-16 min-w-36 items-center justify-center rounded-md border border-line-strong bg-white px-6 font-medium transition-colors hover:border-ink">
                {logo ? <span className="relative block h-8 w-28"><Image src={logo} alt={name} fill sizes="112px" className="object-contain" /></span> : name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
