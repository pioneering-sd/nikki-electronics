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

export const subcategories: Collection[] = [
  sub("led-headlights", "high-output-headlights", "High Output Headlight Bulbs", "LED headlight bulbs rated 140W per pair and up."),
  sub("led-headlights", "everyday-headlights", "Everyday Headlight Bulbs", "90W LED bulbs for daily driving."),
  sub("led-headlights", "plug-and-play-headlights", "Plug and Play Headlight Bulbs", "Halogen-size LED bulbs that clear most dust caps."),
  sub("led-headlights", "mini-projector-headlights", "Mini Projector Headlight Bulbs", "LED bulbs with a small projector lens for reflector housings."),
  sub("fog-lights", "amber-fog-lights", "Amber Fog Lights", "3000K fog bulbs for rain, dust and fog."),
  sub("fog-lights", "white-fog-lights", "White Fog Lights", "6000K fog bulbs that match white headlights."),
  sub("fog-lights", "dual-color-fog-lights", "Dual Color Fog Lights", "Amber and white in one fitting, changed with the fog switch."),
  sub("wiper-blades", "beam-wiper-blades", "Beam Wiper Blades", "One-piece silicone blades without an exposed frame."),
  sub("wiper-blades", "hybrid-wiper-blades", "Hybrid Wiper Blades", "Framed silicone blades under a covered shell."),
  sub("wiper-blades", "flat-wiper-blades", "Flat Wiper Blades", "Low profile silicone blades with a clip-on adapter."),
  sub("wiper-blades", "rear-wipers-and-refills", "Rear Wipers and Refills", "Rear window blades and silicone inserts."),
  sub("floor-mats", "molded-floor-mats", "Molded Floor Mats", "TPE and rubber mats with a raised edge."),
  sub("floor-mats", "coil-and-carpet-mats", "Coil and Carpet Mats", "PVC coil and tufted carpet mats."),
  sub("floor-mats", "trunk-liners", "Trunk Liners", "One-piece liners for the cargo area."),
  sub("accessories", "bulb-fitting-parts", "Bulb Fitting Parts", "Decoders, relay harnesses, dust caps and base holders."),
  sub("accessories", "interior-lighting", "Interior Lighting", "T10 and festoon LED bulbs for cabin and plate lights."),
  sub("accessories", "wiper-adapters", "Wiper Adapters", "Clips that connect a Diode blade to your wiper arm."),
];

export const edits: Collection[] = [
  { slug: "best-sellers", name: "Best Sellers", description: "The parts we are putting forward first across lighting, wipers and mats." },
];
