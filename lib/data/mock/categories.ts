import type { Category, Collection } from "../types";

export const categories: Category[] = [
  {
    slug: "led-headlights",
    name: "LED Headlights",
    singular: "LED headlight",
    description: "LED headlight bulbs by socket, from 70W plug and play to 200W per pair.",
  },
  {
    slug: "fog-lights",
    name: "Fog Lights",
    singular: "Fog light",
    description: "Amber, white and dual color LED fog bulbs, plus 3 inch projector units.",
  },
  {
    slug: "led-auto-bulbs",
    name: "LED Auto Bulbs",
    singular: "LED auto bulb",
    description: "Signal, reverse, plate and cabin bulbs by base type.",
  },
  {
    slug: "projector-lenses",
    name: "Projector Lenses",
    singular: "Projector lens",
    description: "Bi-LED projector units and mini projector bulbs.",
  },
  {
    slug: "offroad-lights",
    name: "Offroad Lights",
    singular: "Offroad light",
    description: "Pods, driving lights and sealed beam replacements for trucks and 4x4s.",
  },
  {
    slug: "wiper-blades",
    name: "Wiper Blades",
    singular: "Wiper blade",
    description: "Silicone wiper blades from 14 to 28 inch, with six adapter types.",
  },
  {
    slug: "floor-mats",
    name: "Floor Mats",
    singular: "Floor mat",
    description: "Molded, coil and carpet mats cut to the make and model of the car.",
  },
  {
    slug: "accessories",
    name: "Accessories",
    singular: "Accessory",
    description: "Decoders, harnesses, dust caps, interior bulbs and wiper adapters.",
  },
];

const sub = (parentSlug: Category["slug"], slug: string, name: string, description: string): Collection => {
  const parent = categories.find((category) => category.slug === parentSlug)!;
  return { slug, name, description, category: parentSlug, parent: { slug: parent.slug, name: parent.name } };
};

/** The same tree as the catalogue_schema migration. */
export const subcategories: Collection[] = [
  sub("led-headlights", "top-level", "Top Level", "The highest output headlight bulbs in the range."),
  sub("led-headlights", "middle-level", "Middle Level", "Headlight bulbs between entry price and full output."),
  sub("led-headlights", "entry-level", "Entry Level", "Headlight bulbs at the lowest prices in the range."),
  sub("led-headlights", "oem-odm", "OEM/ODM", "Headlight bulbs also supplied for private label."),
  sub("led-headlights", "plug-and-play", "1:1 Plug and Play", "Bulbs the same size as the halogen they replace."),
  sub("led-auto-bulbs", "t25-t20", "T25/T20", "Turn signal, brake and daytime running bulbs."),
  sub("led-auto-bulbs", "t15", "T15", "Reverse and backup light bulbs."),
  sub("led-auto-bulbs", "t10", "T10", "Plate, map, dome and dashboard bulbs."),
  sub("led-auto-bulbs", "festoon", "Festoon", "Tube bulbs from 31 to 41 mm for cabin and trunk lights."),
  sub("projector-lenses", "projector-lens", "Projector Lens", "Bi-LED projector units for headlight retrofits."),
  sub("projector-lenses", "mini-projector-lens", "Mini Projector Lens", "Bulbs with a small projector lens built in."),
  sub("offroad-lights", "3-inch-pods", '3" Pods', "3 inch work lights."),
  sub("offroad-lights", "4-inch-pods", '4" Pods', "4 inch work, fog and driving lights."),
  sub("offroad-lights", "4-5-inch-pods", '4.5" Pods', "4.5 inch driving lights."),
  sub("offroad-lights", "5-inch-pods", '5" Pods', "5 inch work and driving lights."),
  sub("offroad-lights", "7-inch-pods", '7" Pods', "7 inch work and driving lights."),
  sub("offroad-lights", "9-inch-pods", '9" Pods', "9 inch work and driving lights."),
  sub("offroad-lights", "square-truck-headlights", "Square Truck Headlights", "4x6 and 5x7 inch sealed beam replacements."),
  sub("offroad-lights", "round-truck-headlights", "Round Truck Headlights", "5.75 and 7 inch round sealed beam replacements."),
];

export const edits: Collection[] = [
  { slug: "best-sellers", name: "Best Sellers", description: "The parts we are putting forward first across lighting, wipers and mats." },
];
