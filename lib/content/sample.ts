import type { Dealer, Faq, Fitment, FitmentPosition, Promo, Vehicle } from "./types";

/**
 * Sample content, shown without Supabase keys and loaded by `npm run content:seed`
 * with source = 'seed_dummy'. Nothing here is a real dealer, car or code.
 */
export const samplePromo: Promo = {
  enabled: true,
  text: "Sample offer: 10% off with this code.",
  code: "DEMO10",
  link: { label: "Shop all products", href: "/products" },
};

const dealer = (region: Dealer["region"], countryCode: string, city: string, type: string): Dealer => ({
  id: `sample-${countryCode.toLowerCase()}`, name: "Sample dealer (placeholder)", type, region, countryCode, city,
  address: "Address to follow", phone: "", whatsapp: "", email: "", website: "", isSample: true,
});

export const sampleDealers: Dealer[] = [
  dealer("Americas", "US", "Houston", "Distributor"),
  dealer("Americas", "MX", "Monterrey", "Retailer"),
  dealer("Middle East and Africa", "AE", "Dubai", "Distributor"),
  dealer("Middle East and Africa", "KW", "Kuwait City", "Retailer"),
  dealer("Middle East and Africa", "KE", "Nairobi", "Workshop"),
  dealer("Europe", "DE", "Hamburg", "Retailer"),
  dealer("Asia Pacific", "IN", "Kolkata", "Distributor"),
  dealer("Asia Pacific", "JP", "Osaka", "Retailer"),
];

type Sizes = [low: string, high: string, fog: string, driver: string, passenger: string, rear: string, adapter: string];

/** Made-up makes, so nobody buys a bulb for a real car from sample data. */
const sampleCars: [make: string, model: string, from: number, to: number, sizes: Sizes][] = [
  ["Sample Motors", "Hatch One", 2012, 2017, ["H4", "H4", "H11", '24"', '16"', '14"', "B1"]],
  ["Sample Motors", "Hatch One", 2018, 2024, ["H11", "9005", "H11", '26"', '16"', '14"', "B1"]],
  ["Sample Motors", "Sedan Two", 2014, 2020, ["H7", "H7", "H11", '24"', '18"', "", "B2"]],
  ["Sample Motors", "SUV Three", 2016, 2023, ["H11", "9005", "9006", '26"', '18"', '14"', "B5"]],
  ["Sample Motors", "Pickup Four", 2010, 2019, ["H4", "H4", "H1", '22"', '20"', "", "B1"]],
  ["Example Auto", "City", 2011, 2016, ["H4", "H4", "H11", '22"', '14"', '14"', "A"]],
  ["Example Auto", "City", 2017, 2025, ["H7", "H1", "H11", '24"', '15"', '14"', "B2"]],
  ["Example Auto", "Estate", 2013, 2020, ["H7", "H7", "H7", '26"', '17"', '15"', "C"]],
  ["Example Auto", "Crossover", 2018, 2025, ["9006", "9005", "H11", '26"', '16"', '14"', "B1"]],
  ["Example Auto", "Van", 2009, 2021, ["H4", "H4", "H1", '26"', '24"', '16"', "H"]],
  ["Demo Cars", "Coupe", 2015, 2022, ["9012", "9012", "H11", '22"', '20"', "", "B2"]],
  ["Demo Cars", "Roadster", 2012, 2018, ["H1", "H1", "H11", '20"', '18"', "", "B1"]],
  ["Demo Cars", "Family", 2014, 2021, ["H11", "9005", "9005", '28"', '16"', '14"', "C"]],
  ["Demo Cars", "Truck", 2008, 2020, ["H4", "H4", "9006", '24"', '24"', "", "A"]],
  ["Demo Cars", "Mini", 2016, 2024, ["H7", "H7", "H11", '20"', '18"', '14"', "B2"]],
];

const positions: FitmentPosition[] = ["low_beam", "high_beam", "fog", "wiper_driver", "wiper_passenger", "wiper_rear"];

export const sampleVehicles: (Vehicle & { fitments: Fitment[] })[] = sampleCars.map(([make, model, yearFrom, yearTo, sizes]) => ({
  make, model, yearFrom, yearTo, isSample: true,
  fitments: positions.flatMap((position, index) => sizes[index] ? [{
    position, size: sizes[index], adapter: position === "wiper_driver" || position === "wiper_passenger" ? sizes[6] : "", note: "",
  }] : []),
}));

/** Obviously fake. Stored without dashes. */
export const sampleCodes = ["DEMO00000001", "DEMO00000002", "DEMO00000003", "DEMO00000004", "DEMO00000005"];

export const faqGroups = [
  "Ordering", "Shipping and delivery", "Lead time", "Warranty", "Returns", "Fitment", "Installation",
  "Dealers and minimum orders", "Authenticity and quality",
];

const group = (name: string, entries: [question: string, answer: string][]): Faq[] =>
  entries.map(([question, answer]) => ({ group: name, question, answer }));

/** Starting answers. `[CLIENT TO CONFIRM: ...]` marks every fact we do not have. */
export const sampleFaqs: Faq[] = [
  ...group("Ordering", [
    ["Can I see prices in my own currency?", "Yes. Choose your country at the top of any page and every price changes. The rates are approximate for now."],
    ["Can I order a large quantity?", "Yes. Add the parts to your [cart](/cart) and choose Request a quote. We reply with a price for the whole list."],
    ["Can I change or cancel an order?", "Contact us as soon as you notice. Once a parcel has left, it has to be treated as a return. [CLIENT TO CONFIRM: cut-off time for changes]"],
  ]),
  ...group("Shipping and delivery", [
    ["Do you ship to my country?", "We ship internationally. Choose your country and the cart tells you if we do not deliver there. [CLIENT TO CONFIRM: list of countries]"],
    ["How long does delivery take?", "Each product page shows an estimate for your country. It is a guide, not a promise. [CLIENT TO CONFIRM: couriers and delivery times]"],
    ["Who pays import duty?", "The customer, unless the order says otherwise. Your local customs office sets the amount."],
  ]),
  ...group("Lead time", [
    ["How soon is an order packed?", "Parts in stock go out first. [CLIENT TO CONFIRM: packing time in working days]"],
    ["What if a part is out of stock?", "Open the part, choose the option you need and leave your email address. We write once, when it is back."],
    ["Do floor mats take longer?", "Yes, because they are cut for one model. [CLIENT TO CONFIRM: lead time for mats]"],
  ]),
  ...group("Warranty", [
    ["How long is the warranty?", "It depends on the part. If a part has a warranty, the period is on its product page. The [warranty page](/warranty) explains what it covers."],
    ["Do I have to register?", "Registering keeps your purchase date on file, which makes a claim quicker. [CLIENT TO CONFIRM: whether registration is required]"],
  ]),
  ...group("Returns", [
    ["Can I return a part that does not fit?", "Unused parts in their original pack can be returned. Contact us before you fit or modify anything. [CLIENT TO CONFIRM: return period]"],
    ["Who pays for return postage?", "We do if we sent the wrong part or it arrived faulty. [CLIENT TO CONFIRM: rule for other returns]"],
  ]),
  ...group("Fitment", [
    ["How do I find my bulb socket?", "Look for a code such as H4, H7 or 9005 on the base of the old bulb, or in the owner's manual. Low beam, high beam and fog lights can each use a different one. See the [socket guide](/guides/headlight-bulb-socket)."],
    ["Which blade length do I need?", "Measure the old blade from end to end, in inches. Do both sides, because the driver's side is often longer."],
    ["Which wiper adapter do I need?", "Take the old blade off and compare the bare end of the arm with our [adapter guide](/guides/wiper-size-and-adapter)."],
    ["Can I search by car?", "Yes, on [Find Your Fit](/fitment). Always check the result against the old part before you order."],
  ]),
  ...group("Installation", [
    ["Is the wattage per bulb or per pair?", "It varies by maker. Check the Power line in the specification table on the product page, and ask us if it does not say."],
    ["Will my dash show a bulb warning?", "Some cars check for the load of a halogen bulb and report a fault when they see an LED. A CANbus decoder solves it on many models."],
    ["Are LED bulbs road legal where I live?", "The rules differ. Some countries do not allow LED bulbs in housings approved for halogen. Please check the rule where you drive."],
    ["Should I clean the windshield before fitting new blades?", "Yes. Dirt and old wax make new blades streak and chatter."],
  ]),
  ...group("Dealers and minimum orders", [
    ["How do I become a dealer?", "Fill in the [dealer form](/dealers) with your market and the categories you sell."],
    ["Is there a minimum order?", "[CLIENT TO CONFIRM: minimum order for dealers]"],
    ["Do you make private-label or custom packs?", "Send us a message and choose OEM/ODM or Packaging and custom branding. [CLIENT TO CONFIRM: minimum quantities]"],
  ]),
  ...group("Authenticity and quality", [
    ["How do I know a part is genuine?", "Type the code from the pack into the [genuine product check](/verify). [CLIENT TO CONFIRM: which packs carry a code]"],
    ["What certificates do the parts have?", "If we hold a manual, datasheet or certificate for a part, you can download it on its product page."],
  ]),
];
