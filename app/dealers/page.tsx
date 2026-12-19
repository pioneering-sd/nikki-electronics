import Link from "next/link";
import { DealerForm } from "@/components/forms/enquiry-forms";
import { PageIntro } from "@/components/layout/page-intro";
import { ButtonLink } from "@/components/ui/button";
import { ClientNote } from "@/components/ui/client-note";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Become a Dealer",
  description: "Trade pricing on Diode lighting, wiper blades and floor mats for retailers, workshops and distributors.",
  path: "/dealers",
});

const benefits = [
  { title: "Trade pricing", body: "A separate price list by volume, across every category.", note: "discount tiers" },
  { title: "One order, whole range", body: "Bulbs, fog lights, blades, mats and accessories on the same invoice and in the same shipment." },
  { title: "Retail-ready packs", body: "Blades and bulbs arrive boxed, with the SKU on the pack, ready for the shelf." },
  { title: "Fitment support", body: "Your counter staff can send us a vehicle or a photo and get the part number back.", note: "support hours and channel" },
];

export default function DealersPage() {
  return (
    <>
      <PageIntro title="Stock Diode in your shop, workshop or market.">
        <p>We work with retailers, garages, online sellers and importers. Tell us where you are and what you sell.</p>
        <ButtonLink href="#enquiry" size="lg" className="mt-8">Send an enquiry</ButtonLink>
      </PageIntro>
      <section className="container-site grid gap-x-14 gap-y-8 py-16 md:py-28 lg:grid-cols-12">
        <h2 className="display text-[2rem] md:text-[2.75rem] lg:col-span-5">What dealers get</h2>
        <dl className="border-t border-line-strong lg:col-span-7">
          {benefits.map((benefit) => (
            <div key={benefit.title} className="grid gap-x-8 gap-y-2 border-b border-line py-7 md:grid-cols-[14rem_1fr]">
              <dt className="heading text-lg">{benefit.title}</dt>
              <dd className="text-soft">{benefit.body}{benefit.note && <span className="mt-3 block"><ClientNote>{benefit.note}</ClientNote></span>}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section id="enquiry" className="border-t border-line">
        <div className="container-site grid gap-x-14 gap-y-8 py-16 md:py-28 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="display text-[2rem] md:text-[2.75rem]">Dealer enquiry</h2>
            <p className="mt-4 text-lg text-soft">A few details so the first reply can include the right price list.</p>
            <div className="mt-7 border-l-2 border-gold pl-4">
              <p className="font-medium">Minimum order</p>
              <p className="mt-1 text-soft">Dealer prices start from a minimum order. The quantity is confirmed with your first quote.</p>
              <p className="mt-3"><ClientNote>minimum order for dealers</ClientNote></p>
            </div>
            <p className="mt-7"><Link href="/dealers/locations" className="link">See dealer locations</Link></p>
          </div>
          <div className="lg:col-span-8"><DealerForm /></div>
        </div>
      </section>
    </>
  );
}
