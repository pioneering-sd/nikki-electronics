/** Text blocks, vehicles and dealers that the client edits without a developer. */

export interface Promo {
  enabled: boolean;
  text: string;
  code?: string;
  link?: { label: string; href: string };
}

export interface Banner {
  id: string;
  title: string;
  body: string;
  /** Public URL, or null to use the brand artwork. */
  image: string | null;
  cta: { label: string; href: string } | null;
}

/** Exactly one of `youtubeId` and `src` is set. */
export interface Video {
  id: string;
  title: string;
  note?: string;
  youtubeId: string | null;
  src: string | null;
  poster: string | null;
}

export interface FileLink {
  id: string;
  title: string;
  /** "Manual", "Datasheet", "Certificate" or a catalogue's category. */
  kind: string;
  url: string;
  sizeBytes: number;
  updatedAt?: string;
}

export interface Review {
  id: string;
  rating: number;
  title: string;
  body: string;
  author: string;
  verified: boolean;
  createdAt: string;
}

export interface ProductExtras {
  videos: Video[];
  documents: FileLink[];
  reviews: Review[];
  /** How many approved reviews gave each number of stars. */
  ratings: Record<number, number>;
}

export const dealerRegions = ["Americas", "Middle East and Africa", "Europe", "Asia Pacific"] as const;

export interface Dealer {
  id: string;
  name: string;
  type: string;
  region: (typeof dealerRegions)[number];
  countryCode: string;
  city: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  isSample: boolean;
}

export interface Faq {
  group: string;
  question: string;
  answer: string;
}

/** A model over a span of years. */
export interface Vehicle {
  make: string;
  model: string;
  yearFrom: number;
  yearTo: number;
  isSample: boolean;
}

export const fitmentPositions = {
  low_beam: { label: "Headlight, low beam", collection: "led-headlights" },
  high_beam: { label: "Headlight, high beam", collection: "led-headlights" },
  fog: { label: "Fog light", collection: "fog-lights" },
  wiper_driver: { label: "Wiper, driver side", collection: "wiper-blades" },
  wiper_passenger: { label: "Wiper, passenger side", collection: "wiper-blades" },
  wiper_rear: { label: "Rear wiper", collection: "wiper-blades" },
} as const;
export type FitmentPosition = keyof typeof fitmentPositions;

export interface Fitment {
  position: FitmentPosition;
  /** A bulb socket or a blade length, as products spell it. */
  size: string;
  adapter: string;
  note: string;
}
