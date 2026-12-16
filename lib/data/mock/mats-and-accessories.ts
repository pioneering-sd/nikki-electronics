import { buildProduct, choiceVariants, matVariants, socketVariants } from "./build";
import { wiperImages } from "./images";

const MAT_FITMENT = [
  "Choose make, model and year range. Mats are cut to that floor plan.",
  "Left or right hand drive is confirmed with you before dispatch.",
  "Remove the old driver's mat first. Never stack two mats under the pedals.",
];

export const floorMats = [
  buildProduct({
    slug: "diode-molded-tpe-floor-mat-set", name: "Molded TPE Floor Mat Set", sku: "DIO-MT",
    category: "floor-mats", subcategory: "molded-floor-mats", price: 79, keySpecs: "Front and rear, raised edge",
    variants: matVariants("DIO-MT", 79, ["Black", "Gray", "Beige"], ["Nissan Patrol", "Fortuner 2016 on Beige", "City 2020 on Gray"]), bestSeller: true, createdAt: "2026-11-15",
    description: "Molded TPE mats with a raised edge that holds water, mud and sand. Front and rear set, cut to your vehicle.",
    specs: [["Material", "TPE"], ["Edge height", "30 mm"], ["Pieces", "3, rear is one piece"], ["Backing", "Anti-slip, uses factory hooks"], ["Cleaning", "Hose down"]],
    inTheBox: ["Driver mat", "Passenger mat", "One-piece rear mat"], fitment: MAT_FITMENT, warranty: "2 years",
    features: [{ title: "Uses the factory hooks", body: "The driver's mat has eyelets in the same place as the original, so it stays clear of the pedals." }],
  }),
  buildProduct({
    slug: "diode-all-weather-rubber-mat-set", name: "All-Weather Rubber Mat Set", sku: "DIO-MR",
    category: "floor-mats", subcategory: "molded-floor-mats", price: 54, keySpecs: "Front and rear, deep channel",
    variants: matVariants("DIO-MR", 54, ["Black", "Gray"], ["Civic"]), createdAt: "2026-08-09",
    description: "Heavy rubber mats with deep channels, for work vehicles, sand and wet seasons.",
    specs: [["Material", "Natural and synthetic rubber"], ["Channel depth", "9 mm"], ["Pieces", "4"], ["Cleaning", "Hose down"]],
    inTheBox: ["Driver mat", "Passenger mat", "2 rear mats"], fitment: MAT_FITMENT, warranty: "2 years",
    features: [{ title: "Deep channels", body: "Water drops below the surface your shoes touch, and stays there until you lift the mat out." }],
  }),
  buildProduct({
    slug: "diode-pvc-coil-mat-set", name: "PVC Coil Mat Set", sku: "DIO-MC",
    category: "floor-mats", subcategory: "coil-and-carpet-mats", price: 48, keySpecs: "Front and rear, 14 mm coil",
    variants: matVariants("DIO-MC", 48, ["Black", "Gray", "Beige"], ["Beige"]), createdAt: "2026-07-21",
    description: "14 mm PVC coil that lets dust fall through, so the surface looks clean between washes.",
    specs: [["Material", "PVC coil"], ["Thickness", "14 mm"], ["Pieces", "4"], ["Cleaning", "Shake out or rinse"]],
    inTheBox: ["Driver mat", "Passenger mat", "2 rear mats"], fitment: MAT_FITMENT, warranty: "1 year",
    features: [{ title: "Dust falls through", body: "The open coil keeps grit away from shoes and carpet. Lift the mat and shake it out." }],
  }),
  buildProduct({
    slug: "diode-tufted-carpet-mat-set", name: "Tufted Carpet Mat Set", sku: "DIO-MP",
    category: "floor-mats", subcategory: "coil-and-carpet-mats", price: 62, keySpecs: "Front and rear, stitched edge",
    variants: matVariants("DIO-MP", 62, ["Black", "Beige"]), createdAt: "2026-05-27",
    description: "Dense tufted carpet with a stitched edge and a rubber heel pad. The factory look, replaced.",
    specs: [["Material", "Tufted polypropylene"], ["Heel pad", "Rubber, driver side"], ["Pieces", "4"], ["Cleaning", "Vacuum"]],
    inTheBox: ["Driver mat", "Passenger mat", "2 rear mats"], fitment: MAT_FITMENT, warranty: "1 year",
    features: [{ title: "Heel pad where it wears", body: "A rubber pad sits under the driver's heel, the first place a carpet mat wears through." }],
  }),
  buildProduct({
    slug: "diode-tpe-trunk-liner", name: "TPE Trunk Liner", sku: "DIO-ML",
    category: "floor-mats", subcategory: "trunk-liners", price: 58, keySpecs: "One piece, raised edge",
    variants: matVariants("DIO-ML", 58, ["Black"], ["Seltos", "Hilux"]), createdAt: "2026-10-11",
    description: "One-piece molded liner for the cargo area. Holds spills and lifts out to rinse.",
    specs: [["Material", "TPE"], ["Edge height", "40 mm"], ["Pieces", "1"], ["Cleaning", "Hose down"]],
    inTheBox: ["1 trunk liner"], fitment: ["Choose make, model and year range.", "Seven-seat cars: the liner fits with the third row folded."], warranty: "2 years",
    features: [{ title: "A tray, not a sheet", body: "The edge stands 40 mm on all sides, high enough to contain a tipped bottle." }],
  }),
];

export const accessories = [
  buildProduct({
    slug: "diode-canbus-decoder-pair", name: "CANbus Decoder Pair", sku: "DIO-AD",
    category: "accessories", subcategory: "bulb-fitting-parts", price: 16, keySpecs: "Stops bulb warnings",
    variants: socketVariants("DIO-AD", 16, ["H1", "H4", "H7", "H11", "9005", "9006"], ["H1"]), bestSeller: true, createdAt: "2026-09-02",
    description: "Plugs in between the car and an LED bulb to stop flicker and bulb warnings on the dash.",
    specs: [["Input voltage", "9 to 16V DC"], ["Load", "Up to 60W per side"], ["Housing", "Potted aluminum"], ["Sold as", "Pair"]],
    inTheBox: ["2 decoders", "4 cable ties", "Wiring diagram"], fitment: ["Choose the same socket as your bulb.", "Mount the decoder on metal, away from plastic trim. It gets warm in use."], warranty: "1 year",
    features: [{ title: "When you need one", body: "If the dash shows a bulb fault, or the LEDs flicker at idle, the car is checking for a halogen load. The decoder supplies it." }],
  }),
  buildProduct({
    slug: "diode-h4-relay-harness", name: "H4 Relay Harness", sku: "DIO-AH",
    category: "accessories", subcategory: "bulb-fitting-parts", price: 19, keySpecs: "Battery feed, 40A relays",
    createdAt: "2026-04-18",
    description: "Feeds H4 headlights straight from the battery through two 40A relays, and takes the load off the factory switch.",
    specs: [["Relays", "2 x 40A"], ["Cable", "2.5 sq mm copper"], ["Fuse", "30A, inline"], ["Connectors", "H4, ceramic"]],
    inTheBox: ["Harness with relays", "Fuse holder and fuse", "Wiring diagram"], fitment: ["For cars with H4 headlights and a 12V system.", "Suitable for right and left hand drive."], warranty: "1 year",
    features: [{ title: "Full voltage at the bulb", body: "Long factory wiring drops voltage. A direct feed through relays restores it." }],
  }),
  buildProduct({
    slug: "diode-silicone-headlight-dust-caps", name: "Silicone Headlight Dust Caps", sku: "DIO-AC",
    category: "accessories", subcategory: "bulb-fitting-parts", price: 11, keySpecs: "Extra depth for LED bulbs",
    variants: choiceVariants("DIO-AC", "Diameter", [["70 mm", 11], ["80 mm", 11], ["90 mm", 12], ["100 mm", 12, false]]), createdAt: "2026-03-30",
    description: "Deeper caps for headlights where the stock cover no longer closes over an LED bulb.",
    specs: [["Material", "Silicone"], ["Depth", "45 mm"], ["Sold as", "Pair"]],
    inTheBox: ["2 dust caps"], fitment: ["Measure the outer diameter of the opening behind the headlight."], warranty: "1 year",
    features: [{ title: "Keeps moisture out", body: "An open headlight fogs up. These caps stretch over the rim and seal around the cable." }],
  }),
  buildProduct({
    slug: "diode-t10-interior-led-bulbs", name: "T10 Interior LED Bulbs", sku: "DIO-AT",
    category: "accessories", subcategory: "interior-lighting", price: 8, keySpecs: "Pack of 4, 6000K",
    createdAt: "2026-06-02",
    description: "T10 wedge bulbs for cabin, plate and parking lights. Pack of four.",
    specs: [["Base", "T10 wedge"], ["Power", "2W each"], ["Color temperature", "6000K"], ["Polarity", "Works either way round"], ["Sold as", "Pack of 4"]],
    inTheBox: ["4 T10 bulbs"], fitment: ["Replaces T10, W5W and 194 bulbs."], warranty: "1 year",
    features: [{ title: "Either way round", body: "Non-polarized, so there is no wrong way to push them in." }],
  }),
  buildProduct({
    slug: "diode-festoon-led-bulbs", name: "Festoon LED Bulbs", sku: "DIO-AF",
    category: "accessories", subcategory: "interior-lighting", price: 8, keySpecs: "Pack of 2, 31 to 41 mm",
    variants: choiceVariants("DIO-AF", "Festoon length", [["31 mm", 8], ["36 mm", 8], ["39 mm", 8], ["41 mm", 8]]), createdAt: "2026-06-02",
    description: "Festoon LEDs for dome, trunk and plate lights. Pack of two.",
    specs: [["Base", "Festoon"], ["Power", "3W each"], ["Color temperature", "6000K"], ["Sold as", "Pack of 2"]],
    inTheBox: ["2 festoon bulbs"], fitment: ["Measure the old bulb from tip to tip."], warranty: "1 year",
    features: [{ title: "Sprung end caps", body: "Caps on short springs keep contact in worn holders." }],
  }),
  buildProduct({
    slug: "diode-wiper-adapter-kit", name: "Wiper Adapter Kit", sku: "DIO-AK",
    category: "accessories", subcategory: "wiper-adapters", price: 6, images: [wiperImages.adapterChart], keySpecs: "All six types, pair of each",
    createdAt: "2026-12-05",
    description: "A pair of every Diode blade adapter: A, B1, B2, B5, C and H. For workshops, or if you change cars often.",
    specs: [["Types", "A, B1, B2, B5, C, H"], ["Material", "POM plastic"], ["Pieces", "12"]],
    inTheBox: ["12 adapters", "Adapter chart"], fitment: ["Fits Diode beam, hybrid and flat blades."], warranty: "6 months",
    features: [{ title: "Every letter on the chart", body: "Keep one kit on the bench and any Diode blade will fit any of the six arm types." }],
  }),
];
