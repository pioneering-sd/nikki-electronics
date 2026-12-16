import type { ReactNode } from "react";
import { SocialLinks } from "@/components/brand/social-icons";
import { WhatsAppButton } from "@/components/brand/whatsapp-button";
import { ContactForm } from "@/components/forms/enquiry-forms";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ClientNote } from "@/components/ui/client-note";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Ask about fitment, stock, an order or dealer pricing. Send a make, model and year, or a photo of the old part.",
  path: "/contact",
});

export default function ContactPage() {
  const { email, phone, address, hours } = siteConfig.contact as Record<"email" | "phone" | "address" | "hours", string>;
  const details: { label: string; value: ReactNode }[] = [
    { label: "Email", value: email ? <a className="link" href={`mailto:${email}`}>{email}</a> : <ClientNote>support email address</ClientNote> },
    { label: "Phone", value: phone ? <a className="link" href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a> : <ClientNote>phone number</ClientNote> },
    { label: "Address", value: address || <ClientNote>registered address</ClientNote> },
    { label: "Hours", value: hours || <ClientNote>office hours and time zone</ClientNote> },
  ];
  return (
    <div className="container-site pb-24">
      <Breadcrumbs crumbs={[{ name: "Contact", href: "/contact" }]} />
      <div className="grid gap-x-14 gap-y-12 pt-4 md:pt-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h1 className="display text-[2.5rem] md:text-6xl">Ask us what fits.</h1>
          <p className="mt-5 max-w-md text-lg text-soft">Make, model and year is usually enough. A photo of the old bulb or the wiper arm is better.</p>
          <WhatsAppButton className="mt-7" label="Chat on WhatsApp" message="Hello, I need help finding a part." />
          <dl className="mt-10 border-t border-line-strong">
            {details.map((detail) => (
              <div key={detail.label} className="grid grid-cols-[6rem_1fr] items-center gap-4 border-b border-line py-4">
                <dt className="text-soft">{detail.label}</dt><dd>{detail.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6"><SocialLinks /></div>
        </div>
        <div className="lg:col-span-6 lg:col-start-7 lg:pt-3">
          <h2 className="heading mb-6 text-2xl">Send a message</h2>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
