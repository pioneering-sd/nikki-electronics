import { buildProduct, choiceVariants, wiperVariants } from "./build";
import { wiperImages as img } from "./images";

const FITMENT = [
  "Driver and passenger blades are often different lengths. Measure each blade or check the owner's manual.",
  "Match the adapter letter to the end of your wiper arm using the adapter chart.",
  "Fits left and right hand drive cars.",
];
const BOX = ["1 wiper blade", "Adapter of your choice, fitted", "Fitting instructions"];
const silicone = {
  title: "Silicone, not rubber",
  body: "Silicone stays flexible in heat and cold, and leaves a thin water-repellent film on the glass as it wipes. Rain beads and clears instead of smearing.",
};

export const wipers = [
  buildProduct({
    slug: "diode-silicone-beam-wiper-blade", name: "Silicone Beam Wiper Blade", sku: "DIO-WB",
    category: "wiper-blades", subcategory: "beam-wiper-blades", price: 14, keySpecs: "14 to 28 inch, 6 adapters",
    variants: wiperVariants("DIO-WB", 14, { soldOut: ["17", "28/C", "28/H", "24/B5"] }), bestSeller: true, createdAt: "2026-12-05",
    images: [img.beamBlade, img.beamConnector, img.beamPack, img.beamPoster, img.comparison, img.adapterChart],
    description: "One-piece silicone beam blade with a full-length spoiler. 14 to 28 inch, sold singly with the adapter you choose.",
    specs: [["Type", "Beam, frameless"], ["Wiping edge", "Silicone"], ["Lengths", '14" to 28"'], ["Adapters", "A, B1, B2, B5, C, H"], ["Spoiler", "Full length"], ["Sold as", "Single blade"]],
    inTheBox: BOX, fitment: FITMENT, warranty: "1 year",
    features: [
      { ...silicone, image: img.comparison },
      { title: "No frame to collect ice or dirt", body: "A sprung steel strip inside the blade presses it evenly along the glass. The spoiler uses airflow to hold it down at speed.", image: img.beamConnector },
    ],
  }),
  buildProduct({
    slug: "diode-silicone-hybrid-wiper-blade", name: "Silicone Hybrid Wiper Blade", sku: "DIO-WH",
    category: "wiper-blades", subcategory: "hybrid-wiper-blades", price: 12.5, keySpecs: "14 to 28 inch, 6 adapters",
    variants: wiperVariants("DIO-WH", 12.5, { soldOut: ["14", "26/B2"] }), bestSeller: true, createdAt: "2026-12-05",
    images: [img.hybridBlade, img.hybridDetail, img.hybridPoster, img.comparison, img.adapterChart],
    description: "A framed silicone blade under a hard outer shell. Keeps the multi-point pressure of a framed blade and covers the joints.",
    specs: [["Type", "Hybrid, covered frame"], ["Wiping edge", "Silicone"], ["Lengths", '14" to 28"'], ["Adapters", "A, B1, B2, B5, C, H"], ["Pressure points", "4 to 8, by length"], ["Sold as", "Single blade"]],
    inTheBox: BOX, fitment: FITMENT, warranty: "1 year",
    features: [
      { title: "Pressure where the glass curves", body: "The frame spreads arm pressure over several points, which suits deeply curved windshields.", image: img.hybridDetail },
      { ...silicone, image: img.comparison },
    ],
  }),
  buildProduct({
    slug: "diode-silicone-flat-wiper-blade", name: "Silicone Flat Wiper Blade", sku: "DIO-WF",
    category: "wiper-blades", subcategory: "flat-wiper-blades", price: 11, keySpecs: "14 to 28 inch, 6 adapters",
    variants: wiperVariants("DIO-WF", 11, { soldOut: ["19", "28"] }), createdAt: "2026-12-05",
    images: [img.flatSplash, img.flatConnector, img.flatPoster, img.comparison, img.adapterChart],
    description: "Low profile silicone blade with a clip-on adapter. The lightest blade in the range, with a red marker line along the spine.",
    specs: [["Type", "Flat, frameless"], ["Wiping edge", "Silicone"], ["Lengths", '14" to 28"'], ["Adapters", "A, B1, B2, B5, C, H"], ["Profile", "Low"], ["Sold as", "Single blade"]],
    inTheBox: BOX, fitment: FITMENT, warranty: "1 year",
    features: [
      { title: "Clips on without tools", body: "Lift the arm, slide the old blade off, push the new one on until the clip locks. Allow a few minutes per side.", image: img.flatConnector },
      { ...silicone, image: img.comparison },
    ],
  }),
  buildProduct({
    slug: "diode-silicone-beam-wiper-blade-pair", name: "Silicone Beam Blade Pair", sku: "DIO-WB2",
    category: "wiper-blades", subcategory: "beam-wiper-blades", price: 26, keySpecs: "Driver and passenger set",
    variants: choiceVariants("DIO-WB2", "Pair", [['16" + 24"', 26], ['18" + 24"', 27], ['18" + 26"', 28], ['20" + 26"', 29, false], ['22" + 22"', 28]]), createdAt: "2026-12-06",
    images: [img.beamPack, img.beamBlade, img.beamConnector, img.adapterChart],
    description: "Both front blades in one pack, in five common length pairs. Supplied with the A and B1 adapters.",
    specs: [["Type", "Beam, frameless"], ["Wiping edge", "Silicone"], ["Adapters", "A and B1 supplied"], ["Sold as", "Pair"]],
    inTheBox: ["2 wiper blades", "A and B1 adapters", "Fitting instructions"], fitment: FITMENT, warranty: "1 year",
    features: [{ ...silicone, image: img.comparison }],
  }),
  buildProduct({
    slug: "diode-rear-wiper-blade", name: "Rear Wiper Blade", sku: "DIO-WR",
    category: "wiper-blades", subcategory: "rear-wipers-and-refills", price: 9, keySpecs: "10 to 16 inch, rear glass",
    variants: choiceVariants("DIO-WR", "Rear length", [['10"', 9], ['12"', 9], ['14"', 9.5], ['16"', 10, false]]), createdAt: "2026-07-30",
    description: "Silicone rear blade for hatchbacks and SUVs, with clips for the common rear arms.",
    specs: [["Type", "Rear blade"], ["Wiping edge", "Silicone"], ["Lengths", '10" to 16"'], ["Sold as", "Single blade"]],
    inTheBox: ["1 rear blade", "Clip set", "Fitting instructions"], fitment: ["Measure the rear blade, then check the clip type on the arm.", "Does not fit front wiper arms."], warranty: "1 year",
    features: [{ title: "Short blade, full contact", body: "Rear glass curves more than the windshield. The shorter spine keeps the ends touching the glass." }],
  }),
  buildProduct({
    slug: "diode-silicone-wiper-refill", name: "Silicone Wiper Refill", sku: "DIO-WX",
    category: "wiper-blades", subcategory: "rear-wipers-and-refills", price: 5.5, keySpecs: "Cut to length, pair",
    variants: choiceVariants("DIO-WX", "Width", [["6 mm", 5.5], ["8 mm", 5.5]]), createdAt: "2026-06-14",
    description: "Replacement silicone edge for framed blades. 28 inch strips that you cut to length.",
    specs: [["Material", "Silicone"], ["Length", '28", cut to fit'], ["Widths", "6 mm and 8 mm"], ["Sold as", "Pair"]],
    inTheBox: ["2 silicone strips", "Fitting instructions"], fitment: ["For framed and hybrid blades with a replaceable insert.", "Measure the width of the old strip at its spine."], warranty: "6 months",
    features: [{ title: "Keep the frame, change the edge", body: "If the frame is straight and the joints are tight, a new strip is all the blade needs." }],
  }),
];
