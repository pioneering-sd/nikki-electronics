import Link from "next/link";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "FAQ",
  description: "Answers on bulb sockets, wiper lengths and adapters, bulb warnings, currencies, shipping and returns.",
  path: "/faq",
});

const groups = [
  {
    title: "Bulbs",
    items: [
      { q: "How do I find my bulb socket?", a: "Look for a code such as H4, H7 or 9005 on the base of the old bulb. It is also in the owner's manual. Low beam, high beam and fog lights can each use a different one." },
      { q: "Is the wattage per bulb or per pair?", a: "Per pair. A bulb listed at 140W draws about 70W on each side." },
      { q: "Will my dash show a bulb warning?", a: "Some cars check for a halogen load and report a fault when they see an LED. A CANbus decoder solves it on most models." },
      { q: "Are LED bulbs road legal in my country?", a: "The rules differ. Some countries do not allow LED bulbs in housings approved for halogen. Please check the rule where you drive." },
    ],
  },
  {
    title: "Wipers",
    items: [
      { q: "Which blade length do I need?", a: "Measure the old blade from end to end, in inches. Do both sides, because the driver's side is often longer." },
      { q: "Which adapter do I need?", a: "Take the old blade off and compare the bare end of the arm with the adapter chart on any wiper product page. The types are A, B1, B2, B5, C and H." },
      { q: "Why silicone?", a: "It stays flexible in heat and cold, and leaves a water-repellent film on the glass. Clean the windshield before fitting so the film can take hold." },
    ],
  },
  {
    title: "Orders",
    items: [
      { q: "Can I see prices in my own currency?", a: "Yes. Choose your country at the top of any page and every price changes. In this preview the rates are approximate." },
      { q: "Do you ship to my country?", a: "We ship internationally. Cost and delivery time are confirmed at checkout, once ordering opens." },
      { q: "What if the part does not fit?", a: "Contact us before you fit or modify it. The refund policy explains what can be returned." },
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="container-site pb-24">
      <Breadcrumbs crumbs={[{ name: "FAQ", href: "/faq" }]} />
      <div className="grid gap-x-14 gap-y-10 pt-4 md:pt-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-40">
            <h1 className="display text-[2.5rem] md:text-5xl">Questions, answered</h1>
            <p className="mt-5 text-lg text-soft">Not here? <Link href="/contact" className="link text-fg">Ask us directly</Link>.</p>
          </div>
        </div>
        <div className="space-y-14 lg:col-span-8">
          {groups.map((group) => (
            <section key={group.title} aria-label={group.title}>
              <h2 className="heading mb-3 text-2xl">{group.title}</h2>
              <Accordion type="multiple" className="border-t border-line-strong">
                {group.items.map((item) => (
                  <AccordionItem key={item.q} value={item.q} title={item.q}><p className="max-w-prose text-soft">{item.a}</p></AccordionItem>
                ))}
              </Accordion>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
