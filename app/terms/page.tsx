import { LegalPage, type LegalSection } from "@/components/layout/legal-page";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Terms of Sale",
  description: "The terms that apply when you buy from Diode.",
  path: "/terms",
});

const sections: LegalSection[] = [
  {
    title: "Orders",
    body: [
      "An order is accepted when we confirm it by email. If a part is out of stock or was listed at the wrong price, we will tell you and refund any payment.",
    ],
  },
  {
    title: "Prices and currency",
    body: [
      "Prices are shown in the currency of the country you choose. Your bank may apply its own exchange rate or fee. Import duty and local taxes are not included unless stated.",
    ],
  },
  {
    title: "Fitment",
    body: [
      "We give socket, length, adapter and vehicle details to help you choose. Please check them against your own car before fitting. Electrical parts should be fitted by someone qualified to do so.",
    ],
  },
  {
    title: "Road use",
    body: [
      "Lighting rules differ between countries. You are responsible for checking that a bulb or lamp is allowed on public roads where you drive.",
    ],
  },
  {
    title: "Liability",
    body: [
      "This section needs the governing law, the registered company details and the limits of liability that apply to the business.",
    ],
  },
];

export default function Page() {
  return <LegalPage title="Terms of Sale" path="/terms" summary="The agreement between you and us when you place an order." sections={sections} />;
}
