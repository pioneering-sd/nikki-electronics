import { wiperImages } from "./mock/images";

/** Adapter guide. Descriptions cover what the supplied chart shows. Client to confirm. */
export const adapterGuide = [
  { type: "A", arm: "Hook arm or straight bar", look: "The arm end bends back on itself, or ends in a plain square bar." },
  { type: "B1", arm: "Hook arm", look: "The arm end bends into a narrow U shape." },
  { type: "B2", arm: "Pin or side-lock arm", look: "A flat end with a small clip or a pin at the side." },
  { type: "B5", arm: "Wide slot arm", look: "A broad, open channel at the end of the arm." },
  { type: "C", arm: "Claw arm", look: "Two raised jaws that grip the adapter." },
  { type: "H", arm: "Round tube arm", look: "The arm ends in a round, open tube." },
].map((entry) => ({ ...entry, image: `wipers/adapter-${entry.type.toLowerCase()}.webp` }));

export const adapterChartImage = wiperImages.adapterChart;
export const homeWiperImages = {
  glass: wiperImages.glass,
  beam: wiperImages.beamBlade,
  connector: wiperImages.beamConnector,
  hybrid: wiperImages.hybridBlade,
  flat: wiperImages.flatSplash,
};
