import Link from "next/link";
import { getPromo } from "@/lib/content";
import { CopyCode } from "./copy-code";

/** Text, code and link come from the `promo` row of site_settings. Off means nothing is shown. */
export async function PromoStrip() {
  const promo = await getPromo();
  if (!promo) return null;
  return (
    <section aria-label="Offer" className="on-light bg-gold">
      <div className="container-site flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
        <p className="heading text-lg md:text-xl">{promo.text}</p>
        {promo.code && <CopyCode code={promo.code} />}
        {promo.link && <Link href={promo.link.href} className="inline-flex min-h-11 items-center font-medium underline underline-offset-4 md:ml-auto">{promo.link.label}</Link>}
      </div>
    </section>
  );
}
