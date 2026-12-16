import { LegalPage, type LegalSection } from "@/components/layout/legal-page";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Shipping Policy",
  description: "Where Diode ships, how delivery cost is worked out and who pays import duty.",
  path: "/shipping",
});

const sections: LegalSection[] = [
  {
    title: "Where we ship",
    body: [
      "We ship internationally. The list of destinations, and any that are restricted, will be confirmed before ordering opens.",
    ],
  },
  {
    title: "Dispatch",
    body: [
      "In-stock parts are packed within a set number of working days, to be confirmed. Floor mats are cut to order and take longer.",
    ],
  },
  {
    title: "Cost and delivery time",
    body: [
      "Both depend on the weight of the parcel and your country. You will see them at checkout, before you pay.",
    ],
  },
  {
    title: "Customs and duty",
    body: [
      "Parcels that cross a border may be charged import duty or tax by the local customs office. The customer pays these charges unless checkout says otherwise.",
    ],
  },
  {
    title: "Damaged or missing parcels",
    body: [
      "Take a photo of the box and the contents, and contact us within a set number of days, to be confirmed. We will open a claim with the carrier.",
    ],
  },
];

export default function Page() {
  return <LegalPage title="Shipping Policy" path="/shipping" summary="Where we ship, what it costs and what happens at customs." sections={sections} />;
}
