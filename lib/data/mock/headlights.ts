import { buildProduct, socketVariants, type ProductSeed } from "./build";

const BULB_BOX = ["2 LED bulbs", "2 drivers", "Installation manual", "Warranty card"];

const bulbFitment = (body: string) => [
  "Check the socket printed on your old bulb or in the owner's manual before ordering.",
  body,
  "Some cars report a bulb fault with LEDs. A CANbus decoder solves most of these.",
  "Rules on LED bulbs in halogen housings differ by country. Check what applies on public roads where you drive.",
];

interface BulbSeed {
  slug: string;
  name: string;
  sku: string;
  subcategory: string;
  price: number;
  watts: number;
  lumens: string;
  kelvin?: string;
  voltage?: string;
  cooling: string;
  size: string;
  sockets?: string[];
  soldOut?: string[];
  description: string;
  fit?: string;
  features: ProductSeed["features"];
  bestSeller?: boolean;
  createdAt: string;
  warranty?: string;
}

const bulb = (seed: BulbSeed) =>
  buildProduct({
    slug: seed.slug,
    name: seed.name,
    sku: seed.sku,
    category: "led-headlights",
    subcategory: seed.subcategory,
    keySpecs: `${seed.watts}W per pair, ${seed.kelvin ?? "6000K"}`,
    description: seed.description,
    price: seed.price,
    variants: socketVariants(seed.sku, seed.price, seed.sockets, seed.soldOut),
    specs: [
      ["Power", `${seed.watts}W per pair`],
      ["Light output", `${seed.lumens} lm per pair`],
      ["Color temperature", seed.kelvin ?? "6000K"],
      ["Input voltage", seed.voltage ?? "9 to 32V DC"],
      ["Cooling", seed.cooling],
      ["Body", "Aviation aluminum"],
      ["Bulb size", seed.size],
      ["Sold as", "Pair"],
    ],
    inTheBox: BULB_BOX,
    fitment: bulbFitment(seed.fit ?? "Leave about 40 mm of clear space behind the headlight for the fan and driver."),
    warranty: seed.warranty ?? "3 years",
    features: seed.features,
    bestSeller: seed.bestSeller,
    createdAt: seed.createdAt,
  });

export const headlights = [
  bulb({
    slug: "diode-h140-led-headlight-bulb", name: "H140 LED Headlight Bulb", sku: "DIO-H140",
    subcategory: "high-output-headlights", price: 64, watts: 140, lumens: "14,000", cooling: "Dual ball bearing fan", size: "78 x 34 mm",
    soldOut: ["9012"], bestSeller: true, createdAt: "2026-11-20",
    description: "LED headlight bulb, 140W per pair, with the chips set where a halogen filament would sit. Seven sockets, 3-year warranty.",
    features: [
      { title: "Chips in the filament position", body: "Both LED strips sit on a 1.5 mm board at the same height as a halogen filament, so the reflector or projector lens throws the pattern it was designed for." },
      { title: "Collar you can turn", body: "Loosen the collar, set the strips to 3 and 9 o'clock, lock it again. That one adjustment decides whether the cut-off is clean." },
    ],
  }),
  bulb({
    slug: "diode-h90-led-headlight-bulb", name: "H90 LED Headlight Bulb", sku: "DIO-H90",
    subcategory: "everyday-headlights", price: 39, watts: 90, lumens: "9,000", cooling: "Ball bearing fan", size: "72 x 32 mm",
    createdAt: "2026-09-12", warranty: "2 years",
    description: "LED headlight bulb, 90W per pair. The straightforward replacement for a worn halogen, in seven sockets.",
    features: [{ title: "Lower draw, less heat", body: "At 45W per side it runs cooler than our high output bulbs and suits cars with tight space behind the headlight." }],
  }),
  bulb({
    slug: "diode-h200-led-headlight-bulb", name: "H200 LED Headlight Bulb", sku: "DIO-H200",
    subcategory: "high-output-headlights", price: 92, watts: 200, lumens: "20,000", cooling: "Dual fan with copper heat pipe", size: "88 x 38 mm",
    soldOut: ["H1", "9012"], createdAt: "2026-12-01",
    description: "Our highest output bulb, 200W per pair, with a copper heat pipe behind the LED board. 3-year warranty.",
    fit: "Needs about 55 mm behind the headlight. Measure before ordering, or ask us.",
    features: [
      { title: "Copper heat pipe", body: "Heat moves from the board into the pipe, then out through a finned aluminum body. The driver steps power down if the bulb gets too hot." },
      { title: "For projector housings first", body: "At this output the housing matters. We suggest it for projector headlights, and the H140 for reflectors." },
    ],
  }),
  bulb({
    slug: "diode-plugfit-70-led-headlight-bulb", name: "PlugFit 70 LED Headlight Bulb", sku: "DIO-PF70",
    subcategory: "plug-and-play-headlights", price: 34, watts: 70, lumens: "7,000", cooling: "Built-in fan, no external driver", size: "60 x 25 mm",
    bestSeller: true, createdAt: "2026-10-04", warranty: "2 years",
    description: "Halogen-size LED bulb, 70W per pair. No external driver box, and the stock dust cap goes back on in most cars.",
    fit: "Same length as a halogen bulb. Most stock dust caps close over it.",
    features: [{ title: "The driver is inside the bulb", body: "There is one part to fit. Take the halogen out, put this in, plug in the original connector." }],
  }),
  bulb({
    slug: "diode-p140-h4-mini-projector-led-bulb", name: "P140 H4 Mini Projector LED Bulb", sku: "DIO-P140",
    subcategory: "mini-projector-headlights", price: 89, watts: 140, lumens: "14,000", cooling: "Dual fan", size: "98 x 42 mm", sockets: ["H4"],
    bestSeller: true, createdAt: "2026-10-22",
    description: "An H4 LED bulb with its own projector lens. Gives reflector headlights a defined cut-off without opening the housing.",
    fit: "H4 reflector headlights only. Check that the lens clears the glare shield inside the housing.",
    features: [{ title: "The lens is on the bulb", body: "A small projector shapes low beam before the light reaches the reflector. High beam opens a shutter and uses the full bowl." }],
  }),
];
