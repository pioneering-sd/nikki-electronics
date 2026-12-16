/**
 * A price as stored in the catalogue: a USD base, plus optional fixed prices
 * per country. Components pass Money around and never do currency maths.
 */
export interface Money {
  usd: number;
  /** Fixed local prices keyed by ISO country code, in that country's currency. */
  fixed?: Record<string, number>;
}

export const usd = (amount: number): Money => ({ usd: amount });
