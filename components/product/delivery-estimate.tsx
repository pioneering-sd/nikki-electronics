"use client";

import { useCurrency } from "@/components/currency/currency-provider";
import { shippingEstimate } from "@/config/commerce";

export function DeliveryEstimate() {
  const { country } = useCurrency();
  const [min, max] = shippingEstimate(country.code).days;
  return (
    <p className="mb-4">
      <span className="price font-medium">{country.name}: {min} to {max} working days</span>
      <span className="block text-sm text-soft">An estimate, not a promise. Final times come with the order.</span>
    </p>
  );
}
