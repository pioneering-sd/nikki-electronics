import { LegalPage, type LegalSection } from "@/components/layout/legal-page";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How Diode collects, uses and stores customer information.",
  path: "/privacy",
});

const sections: LegalSection[] = [
  {
    title: "What we collect",
    body: [
      "When you place an order we need your name, delivery address, email address and phone number. When you send an enquiry we keep the message and the contact details you give us.",
      "Your country choice and the contents of your cart are stored in your own browser. They are not sent to us until you order.",
    ],
  },
  {
    title: "How we use it",
    body: [
      "To deliver your order, answer your questions, honor the warranty and meet tax and accounting rules. We send marketing email only if you sign up for it, and every message has an unsubscribe link.",
    ],
  },
  {
    title: "Who we share it with",
    body: [
      "Delivery companies, payment providers and the services that run this website. Each receives only what it needs for its part of the job. We do not sell customer data.",
    ],
  },
  {
    title: "How long we keep it",
    body: [
      "Order records are kept for as long as tax law requires. Enquiries that do not lead to an order are deleted after a set period, to be confirmed.",
    ],
  },
  {
    title: "Your choices",
    body: [
      "You can ask for a copy of your data, a correction or its deletion. Contact us and we will confirm your identity before acting on the request.",
    ],
  },
];

export default function Page() {
  return <LegalPage title="Privacy Policy" path="/privacy" summary="What we collect, why we need it and how long we keep it." sections={sections} />;
}
