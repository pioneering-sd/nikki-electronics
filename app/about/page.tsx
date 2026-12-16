import Image from "next/image";
import { PageIntro } from "@/components/layout/page-intro";
import { ButtonLink } from "@/components/ui/button";
import { ClientNote } from "@/components/ui/client-note";
import { siteConfig } from "@/config/site";
import { homeWiperImages } from "@/lib/data/adapters";
import { getImageUrl } from "@/lib/data/images";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "About",
  description: "Diode supplies LED lighting, silicone wiper blades, floor mats and car accessories to drivers, workshops and dealers.",
  path: "/about",
});

const checks = [
  { title: "Does it fit?", body: "Every bulb lists its socket and the space it needs. Every blade lists its length and adapter. Every mat is cut to a model and year." },
  { title: "Does it state its numbers?", body: "Watts are given per pair, because that is how bulbs are sold. Voltage ranges and color temperature sit in the specification table, not in the title." },
  { title: "Can we support it?", body: "If we cannot replace a faulty part under its warranty, we do not list it." },
];

export default function AboutPage() {
  return (
    <>
      <PageIntro title="We sell car parts by the numbers that matter.">
        <p>Socket. Length. Adapter. Model year. Get those right and the part goes on first time.</p>
      </PageIntro>
      <section className="container-site grid gap-x-14 gap-y-10 py-16 md:py-28 lg:grid-cols-12">
        <div className="space-y-6 text-lg lg:col-span-6">
          <h2 className="display text-[2rem] md:text-[2.75rem]">What Diode is</h2>
          <p>
            Diode is the automotive brand of {siteConfig.companyName}. The name and the logo come from the component itself: a diode lets current pass one way, and every LED is one.
          </p>
          <p>
            The range starts with light. LED headlight and fog bulbs in the common sockets. Silicone wiper blades, fitted floor mats and the small parts that make a job go smoothly followed.
          </p>
          <p>We sell to drivers, workshops and dealers, and we ship internationally.</p>
          <div className="flex flex-col items-start gap-2.5 pt-2">
            <ClientNote>year founded and city</ClientNote>
            <ClientNote>who designs and who manufactures Diode parts</ClientNote>
            <ClientNote>countries already served</ClientNote>
          </div>
        </div>
        <div className="reveal relative min-h-96 overflow-hidden rounded-md lg:col-span-5 lg:col-start-8">
          <Image src={getImageUrl(homeWiperImages.flat.path)} alt={homeWiperImages.flat.alt} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
        </div>
      </section>
      <section className="bg-white">
        <div className="container-site py-16 md:py-28">
          <h2 className="display max-w-2xl text-[2rem] md:text-[2.75rem]">Three questions before a part goes on the site</h2>
          <dl className="mt-10 border-t border-line-strong md:mt-14">
            {checks.map((check) => (
              <div key={check.title} className="grid gap-x-10 gap-y-2 border-b border-line py-8 md:grid-cols-12">
                <dt className="heading text-xl md:col-span-5 md:text-2xl">{check.title}</dt>
                <dd className="text-lg text-soft md:col-span-7">{check.body}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/products" variant="ink" size="lg">Shop all products</ButtonLink>
            <ButtonLink href="/contact" variant="outline" size="lg">Contact us</ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
