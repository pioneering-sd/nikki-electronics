/**
 * Specific X7 collections and the category each one fills. Order matters: when
 * a product sits in several, the first match here is its primary category.
 * OEM/ODM comes last because it describes how a bulb is sold, not what it is.
 */
export const collectionToCategory: [collection: string, category: string][] = [
  ["mini-projector-lens", "mini-projector-lens"],
  ["projector-lens", "projector-lens"],
  ["1-1-plug-play", "plug-and-play"],
  ["led-fog-light-bulb", "fog-lights"],
  ["top-level-series", "top-level"],
  ["middle-level-series", "middle-level"],
  ["entry-level-series", "entry-level"],
  ["festoon-31mm-41mm", "festoon"],
  ["t10", "t10"],
  ["t15", "t15"],
  ["t25-t20", "t25-t20"],
  ["3-inch-pods", "3-inch-pods"],
  ["4-inch-pods", "4-inch-pods"],
  ["4-5-inch-pods", "4-5-inch-pods"],
  ["5-inch-pods", "5-inch-pods"],
  ["7-inch-pods", "7-inch-pods"],
  ["9-inch-pods", "9-inch-pods"],
  ["square-truck-headlight", "square-truck-headlights"],
  ["round-truck-headlight", "round-truck-headlights"],
  ["oem-odm-led-headlight", "oem-odm"],
];

/** Broad collections. They confirm membership but never decide the primary category. */
export const parentOnly = new Set(["frontpage", "led-auto-bulbs", "offroad-lights"]);

const bulbFamilies = ["t10", "t15", "t25-t20"];

export function placeProduct(collections: string[]): { primary: string | null; all: string[] } {
  const all = collectionToCategory.filter(([collection]) => collections.includes(collection)).map(([, category]) => category);
  // A part sold for every bulb family belongs to the parent, not to whichever family is listed first.
  if (bulbFamilies.every((family) => all.includes(family))) return { primary: "led-auto-bulbs", all: ["led-auto-bulbs", ...all] };
  return { primary: all[0] ?? null, all };
}
