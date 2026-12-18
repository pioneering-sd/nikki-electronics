/** What to write in the category column of the spreadsheet. Mirrors the catalogue_schema migration. */
const tree: Record<string, { slug: string; children: Record<string, string> }> = {
  "LED Headlights": {
    slug: "led-headlights",
    children: { "Top Level": "top-level", "Middle Level": "middle-level", "Entry Level": "entry-level", "OEM/ODM": "oem-odm", "1:1 Plug and Play": "plug-and-play" },
  },
  "Fog Lights": { slug: "fog-lights", children: {} },
  "LED Auto Bulbs": { slug: "led-auto-bulbs", children: { "T25/T20": "t25-t20", T15: "t15", T10: "t10", Festoon: "festoon" } },
  "Projector Lenses": { slug: "projector-lenses", children: { "Projector Lens": "projector-lens", "Mini Projector Lens": "mini-projector-lens" } },
  "Offroad Lights": {
    slug: "offroad-lights",
    children: {
      '3" Pods': "3-inch-pods", '4" Pods': "4-inch-pods", '4.5" Pods': "4-5-inch-pods", '5" Pods': "5-inch-pods", '7" Pods': "7-inch-pods",
      '9" Pods': "9-inch-pods", "Square Truck Headlights": "square-truck-headlights", "Round Truck Headlights": "round-truck-headlights",
    },
  },
  "Wiper Blades": { slug: "wiper-blades", children: {} },
  "Floor Mats": { slug: "floor-mats", children: {} },
  Accessories: { slug: "accessories", children: {} },
};

export const categoryPaths = new Map(
  Object.entries(tree).flatMap(([name, { slug, children }]) => [
    [name, slug] as const,
    ...Object.entries(children).map(([child, childSlug]) => [`${name} > ${child}`, childSlug] as const),
  ]),
);

const simplify = (path: string) => path.toLowerCase().replace(/\s*>\s*/g, ">").replace(/[“”″]/g, '"').trim();
const simplified = new Map([...categoryPaths].map(([path, slug]) => [simplify(path), slug]));
export const findCategory = (path: string) => simplified.get(simplify(path)) ?? null;
