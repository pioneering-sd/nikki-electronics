/** Stand-in numbers so the cart can be shown to the client. None of them are real. */

/** DUMMY. The only code the cart accepts until real discounts are built. */
export const demoDiscount = { code: "DEMO10", percent: 10 };

/**
 * Countries that cannot be shipped to, as ISO codes, such as ["KP", "SY"].
 * Adds to the countries with `ships_to = false` in the database.
 * Customers there can still browse. [CLIENT TO CONFIRM]
 */
export const notServed: string[] = [];

export interface ShippingEstimate {
  /** Working days. */
  days: [min: number, max: number];
  /** US dollars for the whole order. */
  usd: number;
}

/** DUMMY. Replace with the courier's figures. [CLIENT TO CONFIRM] */
const byCountry: Record<string, ShippingEstimate> = {
  IN: { days: [7, 12], usd: 12 },
  AE: { days: [5, 9], usd: 18 },
  SA: { days: [6, 10], usd: 20 },
  KW: { days: [6, 10], usd: 20 },
  US: { days: [8, 14], usd: 25 },
  CA: { days: [9, 15], usd: 28 },
  GB: { days: [7, 12], usd: 22 },
  DE: { days: [7, 12], usd: 22 },
  JP: { days: [6, 11], usd: 24 },
  AU: { days: [8, 14], usd: 26 },
};
const elsewhere: ShippingEstimate = { days: [10, 20], usd: 30 };

export const shippingEstimate = (countryCode: string) => byCountry[countryCode] ?? elsewhere;
