import type { ProductImage } from "../types";

const image = (
  file: string,
  alt: string,
  width: number,
  height: number,
  fit: ProductImage["fit"] = "contain",
): ProductImage => ({ path: `wipers/${file}.webp`, alt, width, height, fit });

export const wiperImages = {
  beamBlade: image("beam-blade", "Diode silicone beam wiper blade with water beading on the spoiler", 1136, 563, "cover"),
  beamConnector: image("beam-connector", "Close view of the adapter clip on the beam blade", 506, 434, "cover"),
  beamPack: image("beam-pack", "Diode silicone wiper blade in its retail pack", 1184, 1184),
  beamPoster: image("beam-poster", "Diode Premium Silicone Wiper Blade pack and blade, all weather performance", 1500, 1371),
  hybridBlade: image("hybrid-blade", "Diode silicone hybrid wiper blade, full length", 1438, 1438),
  hybridDetail: image("hybrid-detail", "Silicone wiping edge of the hybrid blade, magnified", 530, 440, "cover"),
  hybridPoster: image("hybrid-poster", "Diode silicone hybrid blade with a detail view of the wiping edge", 1438, 1536),
  flatSplash: image("flat-splash", "Diode silicone flat wiper blade over a wet windshield", 533, 808, "cover"),
  flatConnector: image("flat-connector", "Clip fitting on the Diode flat blade", 330, 330, "cover"),
  flatPoster: image("flat-poster", "Diode Premium Silicone flat blade with a close view of the clip fitting", 1478, 1536),
  comparison: image("silicone-vs-normal", "Windshield wiped by a Diode silicone blade on the left and a normal blade on the right", 1500, 1000),
  glass: image("glass-compare", "Wet windshield, clear on the left and streaked on the right", 810, 404, "cover"),
  adapterChart: image("adapter-chart", "Wiper adapter chart showing types A, B1, B2, B5, C and H with matching wiper arms", 1438, 1536),
} as const;
