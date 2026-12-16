export interface NavChild {
  label: string;
  href: string;
  note?: string;
}

export interface NavItem {
  label: string;
  href: string;
  /** Last link in the dropdown. */
  allLabel?: string;
  children?: NavChild[];
}

export const mainNav: NavItem[] = [
  {
    label: "LED Headlights",
    href: "/collections/led-headlights",
    allLabel: "All LED headlights",
    children: [
      { label: "High output", href: "/collections/high-output-headlights", note: "140W and up" },
      { label: "Everyday", href: "/collections/everyday-headlights", note: "90W" },
      { label: "Plug and play", href: "/collections/plug-and-play-headlights", note: "Halogen-size body" },
      { label: "Mini projector", href: "/collections/mini-projector-headlights", note: "Lens built in" },
    ],
  },
  {
    label: "Fog Lights",
    href: "/collections/fog-lights",
    allLabel: "All fog lights",
    children: [
      { label: "Amber", href: "/collections/amber-fog-lights", note: "3000K" },
      { label: "White", href: "/collections/white-fog-lights", note: "6000K" },
      { label: "Dual color", href: "/collections/dual-color-fog-lights", note: "Switch on the stalk" },
    ],
  },
  {
    label: "Wiper Blades",
    href: "/collections/wiper-blades",
    allLabel: "All wiper blades",
    children: [
      { label: "Beam blades", href: "/collections/beam-wiper-blades", note: "Frameless, one piece" },
      { label: "Hybrid blades", href: "/collections/hybrid-wiper-blades", note: "Framed, covered" },
      { label: "Flat blades", href: "/collections/flat-wiper-blades", note: "Low profile" },
      { label: "Rear and refills", href: "/collections/rear-wipers-and-refills", note: "Rear glass, inserts" },
    ],
  },
  {
    label: "Floor Mats",
    href: "/collections/floor-mats",
    allLabel: "All floor mats",
    children: [
      { label: "Molded TPE", href: "/collections/molded-floor-mats", note: "Raised edge" },
      { label: "Coil and carpet", href: "/collections/coil-and-carpet-mats", note: "Softer underfoot" },
      { label: "Trunk liners", href: "/collections/trunk-liners", note: "Cargo area" },
    ],
  },
  {
    label: "Accessories",
    href: "/collections/accessories",
    allLabel: "All accessories",
    children: [
      { label: "Bulb fitting parts", href: "/collections/bulb-fitting-parts", note: "Decoders, caps, harnesses" },
      { label: "Interior lighting", href: "/collections/interior-lighting", note: "T10 and festoon" },
      { label: "Wiper adapters", href: "/collections/wiper-adapters", note: "A, B1, B2, B5, C, H" },
    ],
  },
  { label: "About", href: "/about" },
  { label: "Become a Dealer", href: "/dealers" },
];

export const footerNav: { title: string; links: NavChild[] }[] = [
  {
    title: "Shop",
    links: [
      { label: "LED Headlights", href: "/collections/led-headlights" },
      { label: "Fog Lights", href: "/collections/fog-lights" },
      { label: "Wiper Blades", href: "/collections/wiper-blades" },
      { label: "Floor Mats", href: "/collections/floor-mats" },
      { label: "Accessories", href: "/collections/accessories" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Become a dealer", href: "/dealers" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "FAQ", href: "/faq" },
      { label: "Shipping", href: "/shipping" },
      { label: "Refunds", href: "/refunds" },
      { label: "Your account", href: "/account/login" },
    ],
  },
];

export const policyNav: NavChild[] = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Shipping", href: "/shipping" },
  { label: "Refunds", href: "/refunds" },
];
