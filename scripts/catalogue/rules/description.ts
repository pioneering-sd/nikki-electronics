import type { CatalogueSpec, Removal } from "../lib/types";

/** Text that advertises X7 as a business. The line is dropped and logged. */
const businessRules: [reason: string, pattern: RegExp][] = [
  ["Promotion", /discount|christmas|promo|coupon|\d+% off|savings|checkout/i],
  ["Contact details", /[\w.+-]+@[\w-]+\.\w+|whats ?app|wechat|telegram|\+\d[\d\s-]{7,}/i],
  ["Link", /https?:\/\/|www\.|x7seven\.com/i],
  ["Dealer or wholesale offer", /become a dealer|wholesale|distributor(?!s:)|contact us|inquir|official store|our factory/i],
  ["Marketplace or social", /amazon|alibaba|aliexpress|ebay|facebook|instagram|tiktok|youtube|qr code/i],
  ["X7 branded giveaway", /^x-7seven sticker$/i],
  ["Slogan", /guarantee of safety|brighter|super bright led bulbs|^long lifespan|made in the highest quality|^installation position$/i],
  ["Regional heading", /^(southeast asian market.*|global market|ph:?|id:?|my:?)$/i],
];

/** Source label, lower case, to the label and group shown on the site. */
const labels: [pattern: RegExp, label: string, group: string][] = [
  [/^(wattage|power) per pair$|^led power$|^power$|^led wattage$/, "Power", "Electrical"],
  [/^(operating )?voltage$/, "Voltage", "Electrical"],
  [/^current draw$/, "Current draw", "Electrical"],
  [/^with (built-in )?decoder$|^can bus$/, "Built-in decoder", "Electrical"],
  [/^with built-(in|out) driver$/, "Driver", "Electrical"],
  [/^with positive and negative electrodeless$/, "Non-polarity", "Electrical"],
  [/^with emc certificate$/, "EMC certificate", "Electrical"],
  [/^lumens? ?(per pair|output)?$|^luminous flux$|^raw lumen.*$/, "Light output", "Light"],
  [/^color temperature$/, "Color temperature", "Light"],
  [/^(led type|chips|light source)$/, "LED type", "Light"],
  [/^number of chips$/, "Number of chips", "Light"],
  [/^beam( type)?$/, "Beam", "Light"],
  [/^beam angle$/, "Beam angle", "Light"],
  [/^low beam$/, "Low beam", "Light"],
  [/^high beam$/, "High beam", "Light"],
  [/^high beam\+laser$/, "High beam with laser", "Light"],
  [/^function$/, "Function", "Light"],
  [/^(optional color|color|color options|adjustable color)$/, "Color", "Light"],
  [/^(build|construction|housing)? ?material$/, "Body material", "Build"],
  [/^lens material$/, "Lens material", "Build"],
  [/^mounting bracket$/, "Mounting bracket", "Build"],
  [/^(size|dimensions?|bottom size)$/, "Size", "Build"],
  [/^size\(without bracket\)$/, "Size without bracket", "Build"],
  [/^size\(with bracket\)$/, "Size with bracket", "Build"],
  [/^waterproof( rate)?$/, "Waterproof rating", "Build"],
  [/^(ambient operating|working) temperature$/, "Working temperature", "Build"],
  [/^fan type$|^cooling type$|^heat dissipation mode$/, "Cooling", "Build"],
  [/^with copper (heat dissipation|pipe)$/, "Copper heat pipe", "Build"],
  [/^with temperature control system$/, "Temperature control", "Build"],
  [/^(life ?span|life ?time|led lifetime)$/, "Rated life", "Build"],
  [/^recommended for? projector headlights?$/, "Suits projector headlights", "Fitment"],
  [/^recommended for reflector headlights?$/, "Suits reflector headlights", "Fitment"],
  [/^recommended for motorcycle$/, "Suits motorcycles", "Fitment"],
  [/^recommended for narrow space vehicles$/, "Suits narrow spaces", "Fitment"],
  [/^(usage|application)$/, "Use", "Fitment"],
  [/^fitment$/, "Fits", "Fitment"],
  [/^adapter$/, "Adapter", "Fitment"],
  [/^install method$/, "Installation", "Fitment"],
  [/^non-destructive installation$/, "Fits without cutting", "Fitment"],
  [/^with\/without halo ring\(drl\)$/, "Halo ring", "Build"],
  [/^depth$/, "Depth", "Build"],
  [/^diameter of base$/, "Base diameter", "Build"],
  [/^pcb$/, "Circuit board", "Build"],
  [/^light type$/, "Beam", "Light"],
  [/^connector type$/, "Connector", "Fitment"],
  [/^distributors$/, "Pack size", "General"],
  [/^warranty$/, "Warranty", "General"],
];
/** Facts the source writes without a label. The first group is the value. */
const looseFacts: [pattern: RegExp, label: string, group: string][] = [
  [/^\(fit (12V), (24V) vehicles\)$/i, "Fits", "Fitment"],
  [/^Operation Temperature (.+)$/i, "Working temperature", "Build"],
  [/^(Above [\d,]+ hours) life time$/i, "Rated life", "Build"],
  [/^((?:Electrodeless|Non-polarity) & .*Canbus.*)$/i, "Polarity", "Electrical"],
];
/** Repeats what the variant picker already says. */
const redundant = /^options$/;
const headings = /^(specifications|installation notes|notice|features)$/;
const boxStart = /^package incl?u?de[sd]?\s*[:：]?\s*(.*)$/i;

const decode = (text: string) =>
  text.replace(/&nbsp;|\u00a0/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#0?39;|&rsquo;|&lsquo;/g, "'").replace(/&deg;/g, "°").replace(/&times;/g, "×")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)));

/** Plain text lines. Tags, scripts, styles and emoji do not survive this. */
export const toLines = (html: string) =>
  decode(html.replace(/<(script|style|iframe)[\s\S]*?<\/\1>/gi, "").replace(/<br\s*\/?>|<\/(p|li|div|tr|h\d|ul|ol)>/gi, "\n").replace(/<[^>]+>/g, ""))
    .replace(/[\p{Extended_Pictographic}\u200b-\u200f\ufe0f]/gu, "")
    .split("\n").map((line) => line.replace(/\s+/g, " ").trim()).filter((line) => /[\p{L}\d]/u.test(line));

const tidyValue = (value: string) =>
  value.replace(/：/g, ":").replace(/，/g, ", ").replace(/（/g, " (").replace(/）/g, ")").replace(/\s*[—–]\s*/g, ", ")
    .replace(/X-7SEVEN\s+Customi[sz]ed\s+/gi, "").replace(/(\d)[.,](\d{3})\s*RPM/gi, "$1,$2 rpm").replace(/\bMute Ball Bearing\b/gi, "ball bearing")
    .replace(/Cooling Fan/gi, "fan").replace(/\blumens\b/gi, "lm").replace(/(\d)\s*lm\b/gi, "$1 lm").replace(/\s*\*\s*(\d+)\s*pcs/gi, " x $1").replace(/\/pcs\b/gi, " per piece").replace(/(\d{1,3}),?(\d{3})(?=\s*lm\b)/gi, "$1,$2")
    .replace(/\s*\/\s*(piece|pair|set)\b/gi, (_, unit: string) => ` per ${unit.toLowerCase()}`).replace(/\bper (Pair|Piece|Set)\b/g, (text) => text.toLowerCase()).replace(/,(?=\d+W )/g, ", ").replace(/degrees? Celsius/gi, "°C")
    .replace(/^IP ?(\d\d)$/i, "IP$1").replace(/\bYES\b/, "Yes").replace(/Aircraft[ -]Grade Luxury/i, "Aircraft grade").replace(/Aluminium/g, "Aluminum").replace(/aluminium/g, "aluminum")
    .replace(/^3000K Cool White$/i, "3000K").replace(/^(\d) GIANT COPPER TUBES.*$/i, "$1 copper tubes").replace(/^(\d+)Months$/i, "$1 months").replace(/^NO$/, "No").replace(/^(\d+) (Year|Month)s?$/i, (_, n: string, unit: string) => `${n} ${unit.toLowerCase()}${n === "1" ? "" : "s"}`)
    .replace(/\s+/g, " ").replace(/\s+([,)])/g, "$1").replace(/\.$/, "").trim();

export interface ParsedDescription {
  specs: CatalogueSpec[];
  boxContents: string[];
  prose: string[];
  removed: Removal[];
}

export function parseDescription(html: string): ParsedDescription {
  const result: ParsedDescription = { specs: [], boxContents: [], prose: [], removed: [] };
  const add = (label: string, value: string, group: string) => {
    if (value && !result.specs.some((spec) => spec.label === label)) result.specs.push({ label, value, group });
  };
  let inBox = false;
  // "1000lm*2pcs (DRL) and" carries on to the next line.
  const lines = toLines(html).reduce<string[]>((all, line) => {
    if (/ and$/i.test(all.at(-1) ?? "")) all.push(`${all.pop()} ${line}`);
    else all.push(line);
    return all;
  }, []);

  for (const line of lines) {
    const rule = businessRules.find(([, pattern]) => pattern.test(line));
    if (rule) {
      result.removed.push({ reason: rule[0], text: line });
      continue;
    }
    const sealed = /^(\d) PCS .*LED Headlight For any car with (sealed .*lamp)$/i.exec(line);
    if (sealed) {
      result.boxContents.push(`${sealed[1]} LED headlights`);
      add("Fits", `Any car with a ${sealed[2].toLowerCase()}`, "Fitment");
      continue;
    }
    const fact = looseFacts.find(([pattern]) => pattern.test(line));
    if (fact) {
      const value = fact[1] === "Polarity" ? "Non-polarity, CANbus" : fact[1] === "Fits" ? "12V and 24V vehicles" : line.replace(fact[0], "$1");
      add(fact[1], tidyValue(value), fact[2]);
      continue;
    }
    const box = boxStart.exec(line);
    if (box) {
      inBox = true;
      if (box[1]) result.boxContents.push(tidyValue(box[1]));
      continue;
    }
    const pair = /^([A-Za-z][^:：]{1,45}?)\s*[:：]\s*(.*)$/.exec(line);
    const key = pair?.[1].toLowerCase().trim() ?? "";
    const known = labels.find(([pattern]) => pattern.test(key));
    if (pair && known) {
      inBox = false;
      // The source lost a line break here: "IP 68 High-intensity CREE LEDs".
      const merged = /^(IP ?\d\d)\s+(High-intensity .*)$/i.exec(pair[2]);
      if (merged) add("LED type", tidyValue(merged[2]), "Light");
      add(known[1], tidyValue(merged?.[1] ?? pair[2]), known[2]);
    } else if (redundant.test(key) || headings.test(key)) {
      inBox = false;
    } else if (inBox) {
      result.boxContents.push(tidyValue(line.replace(/^\d+\.\s*/, "").replace(/!$/, "")));
    } else {
      result.prose.push(tidyValue(line.replace(/^-+\s*/, "")).replace(/!$/, ""));
    }
  }
  return result;
}
