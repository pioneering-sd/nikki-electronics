import Link from "next/link";

const points = [
  { title: "Genuine products", body: "Every part comes from Diode, and every pack carries the SKU shown on its product page." },
  { title: "Warranty by product", body: "6 months to 3 years, written on every product page and on the card in the box.", link: { label: "Read the refund policy", href: "/refunds" } },
  { title: "International shipping", body: "Choose your country once and see prices in your own currency. Cost and delivery time are confirmed before you pay.", link: { label: "Shipping details", href: "/shipping" } },
  { title: "Help with fitment", body: "Send us your make, model and year, or a photo of the old part. We will tell you which one fits before you order.", link: { label: "Contact us", href: "/contact" } },
];

export function Assurances() {
  return (
    <section aria-labelledby="assurance-title" className="container-site grid gap-x-14 gap-y-10 py-16 md:py-28 lg:grid-cols-12">
      <h2 id="assurance-title" className="display text-[2.25rem] md:text-[3.25rem] lg:sticky lg:top-40 lg:col-span-5 lg:self-start">
        The right part, with someone to ask.
      </h2>
      <dl className="border-t border-line-strong lg:col-span-7">
        {points.map((point) => (
          <div key={point.title} className="grid gap-x-8 gap-y-2 border-b border-line py-7 md:grid-cols-[14rem_1fr]">
            <dt className="heading text-lg">{point.title}</dt>
            <dd className="text-soft">
              {point.body}
              {point.link && <Link href={point.link.href} className="link mt-2 block w-fit text-fg">{point.link.label}</Link>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
