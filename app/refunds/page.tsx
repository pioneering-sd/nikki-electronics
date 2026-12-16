import { LegalPage, type LegalSection } from "@/components/layout/legal-page";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Refund Policy",
  description: "Returns, refunds and warranty claims on Diode parts.",
  path: "/refunds",
});

const sections: LegalSection[] = [
  {
    title: "Returns",
    body: [
      "Unused parts in their original pack can be returned within a set period, to be confirmed. Contact us first so we can give you the return address and a reference.",
    ],
  },
  {
    title: "What cannot be returned",
    body: [
      "Parts that have been fitted, cut or modified, and floor mats made to order, unless they are faulty or we sent the wrong item.",
    ],
  },
  {
    title: "Refunds",
    body: [
      "Refunds go back to the original payment method once the part has arrived and been checked. Your bank decides how long it takes to appear.",
    ],
  },
  {
    title: "Warranty claims",
    body: [
      "Each product page lists its warranty period. It covers manufacturing faults, not wear, accident damage or incorrect fitting. Send us the order number, a photo and a short description of the fault.",
    ],
  },
  {
    title: "Wrong part ordered",
    body: [
      "It happens. If the part is unused, we will exchange it for the right one. You pay the difference in price and the return postage.",
    ],
  },
];

export default function Page() {
  return <LegalPage title="Refund Policy" path="/refunds" summary="What you can return, how to do it and how warranty claims work." sections={sections} />;
}
