import { buildProduct, choiceVariants, socketVariants } from "./build";

const FOG_SOCKETS = ["H1", "H7", "H11", "9005", "9006", "9012"];
const BOX = ["2 LED fog bulbs", "2 drivers", "Installation manual", "Warranty card"];
const FITMENT = [
  "Fog lights often use a different socket from the headlights. Check both.",
  "IP rating applies to the bulb once the rubber seal is seated in the lamp.",
  "Fits 12V vehicles unless the specification lists 24V.",
];

export const fogLights = [
  buildProduct({
    slug: "diode-f60-amber-led-fog-bulb", name: "F60 Amber LED Fog Bulb", sku: "DIO-F60A",
    category: "fog-lights", subcategory: "amber-fog-lights", price: 32, keySpecs: "60W per pair, 3000K",
    variants: socketVariants("DIO-F60A", 32, FOG_SOCKETS, ["9012"]), bestSeller: true, createdAt: "2026-11-10",
    description: "Amber LED fog bulb at 3000K, 60W per pair. Less glare back from rain and fog than white light.",
    specs: [["Power", "60W per pair"], ["Light output", "6,000 lm per pair"], ["Color temperature", "3000K amber"], ["Input voltage", "9 to 32V DC"], ["Ingress rating", "IP67 when sealed"], ["Sold as", "Pair"]],
    inTheBox: BOX, fitment: FITMENT, warranty: "2 years",
    features: [{ title: "Why amber", body: "Short wavelengths scatter more in water droplets. Removing the blue part of the beam means less light bouncing back at the driver." }],
  }),
  buildProduct({
    slug: "diode-f60-white-led-fog-bulb", name: "F60 White LED Fog Bulb", sku: "DIO-F60W",
    category: "fog-lights", subcategory: "white-fog-lights", price: 32, keySpecs: "60W per pair, 6000K",
    variants: socketVariants("DIO-F60W", 32, FOG_SOCKETS), createdAt: "2026-11-10",
    description: "White LED fog bulb at 6000K, 60W per pair. Matches the color of our H-series headlight bulbs.",
    specs: [["Power", "60W per pair"], ["Light output", "6,400 lm per pair"], ["Color temperature", "6000K"], ["Input voltage", "9 to 32V DC"], ["Ingress rating", "IP67 when sealed"], ["Sold as", "Pair"]],
    inTheBox: BOX, fitment: FITMENT, warranty: "2 years",
    features: [{ title: "Matched to the headlights", body: "Headlights and fogs at 6000K look like one set, with no yellow pair under a white pair." }],
  }),
  buildProduct({
    slug: "diode-f70-dual-color-led-fog-bulb", name: "F70 Dual Color LED Fog Bulb", sku: "DIO-F70D",
    category: "fog-lights", subcategory: "dual-color-fog-lights", price: 46, keySpecs: "70W per pair, 3000K and 6000K",
    variants: socketVariants("DIO-F70D", 46, ["H7", "H11", "9005", "9006"], ["H7"]), createdAt: "2026-12-03",
    description: "Amber and white in one bulb. Turn the fog switch off and on again within two seconds to change color.",
    specs: [["Power", "70W per pair"], ["Light output", "7,000 lm per pair"], ["Color temperature", "3000K and 6000K"], ["Input voltage", "9 to 18V DC"], ["Ingress rating", "IP67 when sealed"], ["Sold as", "Pair"]],
    inTheBox: BOX, fitment: FITMENT, warranty: "2 years",
    features: [{ title: "No extra wiring", body: "The color change uses the factory fog switch. There is no remote and no separate controller to mount." }],
  }),
  buildProduct({
    slug: "diode-3-inch-bi-led-fog-projector-with-universal-bracket-set", name: "3 Inch Bi-LED Fog Projector with Universal Bracket Set", sku: "DIO-FP3",
    category: "fog-lights", subcategory: "dual-color-fog-lights", price: 118, keySpecs: "90W per pair, 3000K and 6000K",
    variants: choiceVariants("DIO-FP3", "Bracket", [["Universal", 118], ["Toyota", 124], ["Honda", 124], ["Nissan", 124, false]]), createdAt: "2026-09-25",
    description: "Complete 3 inch fog projector with low beam, high beam and an amber mode. Replaces the whole factory fog lamp.",
    specs: [["Lens", "3 inch glass"], ["Power", "90W per pair"], ["Color temperature", "3000K and 6000K"], ["Input voltage", "9 to 18V DC"], ["Ingress rating", "IP67"], ["Sold as", "Pair"]],
    inTheBox: ["2 projector units", "Bracket set", "Wiring harness with relay", "Installation manual"],
    fitment: ["Replaces the full fog lamp, not only the bulb.", "Vehicle brackets fit the factory fog opening. The universal set may need drilling.", "Professional fitting recommended."],
    warranty: "2 years",
    features: [{ title: "Projector cut-off, low on the bumper", body: "A shutter inside the lens keeps low beam below the sightline of oncoming drivers." }],
  }),
];
