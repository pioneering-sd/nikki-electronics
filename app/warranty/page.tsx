import { RichText } from "@/components/content/rich-text";
import { WarrantyForm } from "@/components/forms/warranty-form";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Warranty",
  description: "What the Diode warranty covers, how to make a claim and how to register a part.",
  path: "/warranty",
});

const sections = [
  { title: "How long it lasts", body: "Each part that has a warranty shows the period on its product page. It starts on the day of delivery. [CLIENT TO CONFIRM: period for each category]" },
  { title: "What it covers", body: "Faults in materials or manufacture that appear in normal use. [CLIENT TO CONFIRM: repair, replacement or refund]" },
  { title: "What it does not cover", body: "Wear, such as a wiper strip that has reached the end of its life. Damage from an accident, wrong fitting, water let in by an open lamp housing, or changes made to the part. [CLIENT TO CONFIRM: full list of exclusions]" },
  { title: "How to claim", body: "Send us the product, your order number or serial number, and a photo or short video of the fault through the [contact page](/contact). Keep the part until we reply. [CLIENT TO CONFIRM: reply time and who pays for return postage]" },
  { title: "Your legal rights", body: "Consumer law in your country may give you more than this warranty does. Nothing here takes that away." },
];

export default function WarrantyPage() {
  return (
    <div className="container-site pb-24">
      <Breadcrumbs crumbs={[{ name: "Warranty", href: "/warranty" }]} />
      <div className="grid gap-x-14 gap-y-16 pt-4 md:pt-8 lg:grid-cols-12">
        <article className="lg:col-span-5">
          <h1 className="display text-[2.5rem] md:text-5xl">Warranty</h1>
          {sections.map(({ title, body }) => (
            <section key={title} className="mt-9"><h2 className="heading text-xl">{title}</h2><RichText text={body} className="mt-3 leading-relaxed text-soft" /></section>
          ))}
        </article>
        <section id="register" aria-labelledby="register-title" className="scroll-mt-40 lg:col-span-6 lg:col-start-7 lg:pt-3">
          <h2 id="register-title" className="heading text-2xl">Register a part</h2>
          <p className="mb-6 mt-3 text-soft">Puts your purchase date on file, so a claim is quicker.</p>
          <WarrantyForm />
        </section>
      </div>
    </div>
  );
}
