/** Deterministic titles. Fix single products in data/title-overrides.json, not here. */
const kinds: Record<string, string> = {
  "top-level": "LED Headlight Bulb", "middle-level": "LED Headlight Bulb", "entry-level": "LED Headlight Bulb",
  "oem-odm": "LED Headlight Bulb", "plug-and-play": "LED Headlight Bulb", "fog-lights": "LED Fog Light Bulb",
  "t25-t20": "T20/T25 LED Signal Bulb", t15: "T15 LED Reverse Light Bulb", t10: "T10 LED Bulb", festoon: "Festoon LED Bulb",
  "projector-lens": "Bi-LED Projector Lens", "mini-projector-lens": "Mini Projector Lens",
};

/** Words that may follow a series name and still belong to it. */
const partOfName = /^(pro|plus|mini|max|s|s2|d|rose|wolf|triple|wireless|gt7|h15|\d000k|\d[358]00k|original)$/i;
const seriesStart = /^(x-(?!7seven)[a-z0-9]+|a\d{2,3}|r8|y7|saber|lumino|apollo)$/i;
const modelCode = /\b(X7LHR\d+|X7STH\d+|DLX\d+|WLX[A-Z]+\d+)\b/;

const properCase = (word: string) => (/^[A-Z]{4,}$/.test(word) ? word[0] + word.slice(1).toLowerCase() : word);

const tidySeries = (name: string) =>
  name.split(" ").map((word) => word.split("-").map((part) => (part.length > 3 ? properCase(part) : part)).join("-"))
    .join(" ").replace(/\bMINI\b/, "Mini").replace(/ Original/, "").replace(/\bGt7\b/, "GT7");

function seriesName(words: string[]): string | null {
  const start = words.findIndex((word) => seriesStart.test(word));
  if (start < 0) return null;
  let end = start + 1;
  while (end < words.length && partOfName.test(words[end])) end += 1;
  const name = tidySeries(words.slice(start, end).join(" "));
  return /^(R8|Y7|Apollo|Lumino)\b/.test(name) ? `X-${name}` : name;
}

/** "7 Inch 80W ... Led Driving Light With DRL - DLX0025" to "7 Inch 80W Yellow Combo Beam LED Driving Light DLX0025". */
function modelTitle(source: string, code: string): string | null {
  const size = /^([\d.]+(?:X\d)?)\s*(?:inch|"|'')/i.exec(source)?.[1].replace(/X/i, "x");
  if (!size) return null;
  const watts = /\b(\d+)w\b/i.exec(source)?.[1];
  const beam = /\b(spot|flood|combo|hi-lo) beam/i.exec(source)?.[1];
  const both = /spot beam/i.test(source) && /flood beam/i.test(source);
  const kind = /halo ring/i.test(source) ? "Halo Ring LED Headlight"
    : /driving light/i.test(source) ? "LED Driving Light"
    : /side shooter/i.test(source) ? "LED Side Shooter"
    : /work light/i.test(source) ? "LED Work Light"
    : /fog light/i.test(source) ? "LED Fog Light"
    : "LED Headlight";
  return [
    `${size} Inch`,
    watts && `${watts}W`,
    /white & amber/i.test(source) ? "White and Amber" : /\b(red|black|yellow|amber)\b(?! turn)/i.exec(source)?.[1],
    /\bround\b/i.test(source) ? "Round" : /\bsquare\b/i.test(source) ? "Square" : /\brectangle\b/i.test(source) ? "Rectangular" : null,
    both ? "Spot or Flood Beam" : beam && (/hi-lo/i.test(beam) ? "High and Low Beam" : `${beam[0].toUpperCase()}${beam.slice(1).toLowerCase()} Beam`),
    /dual row/i.test(source) ? "Dual Row" : /triple row/i.test(source) ? "Triple Row" : null,
    kind,
    /with drl/i.test(source) && kind === "LED Headlight" && "with DRL",
    code,
  ].filter(Boolean).join(" ");
}

export function cleanTitle(source: string, category: string | null, specWatts: string | null): string | null {
  const body = source.replace(/^X-7SEVEN\s+/i, "").replace(/\s+/g, " ").trim();
  const code = modelCode.exec(body)?.[1];
  if (code) return modelTitle(body, code);
  const name = seriesName(body.split(" "));
  const kind = category && kinds[category];
  if (!name || !kind) return null;
  const watts = /\b(\d+)\s?w\b/i.exec(body)?.[1] ?? specWatts;
  const fullName = `${name} ${kind}`.replace(/\b(Mini) Mini\b/, "$1");
  return `${fullName}${watts ? `, ${watts}W` : ""}`;
}

export const slugify = (text: string) =>
  text.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
