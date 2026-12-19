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
      { label: "Top Level", href: "/collections/top-level", note: "Highest output" },
      { label: "Middle Level", href: "/collections/middle-level" },
      { label: "Entry Level", href: "/collections/entry-level", note: "Lowest price" },
      { label: "OEM/ODM", href: "/collections/oem-odm", note: "Private label" },
      { label: "1:1 Plug and Play", href: "/collections/plug-and-play", note: "Halogen-size body" },
    ],
  },
  { label: "Fog Lights", href: "/collections/fog-lights" },
  {
    label: "LED Auto Bulbs",
    href: "/collections/led-auto-bulbs",
    allLabel: "All auto bulbs",
    children: [
      { label: "T25/T20", href: "/collections/t25-t20", note: "Signal, brake, daytime" },
      { label: "T15", href: "/collections/t15", note: "Reverse" },
      { label: "T10", href: "/collections/t10", note: "Plate, map, dash" },
      { label: "Festoon", href: "/collections/festoon", note: "Cabin, trunk" },
    ],
  },
  {
    label: "Projector Lenses",
    href: "/collections/projector-lenses",
    allLabel: "All projector lenses",
    children: [
      { label: "Projector Lens", href: "/collections/projector-lens", note: "Bi-LED units" },
      { label: "Mini Projector Lens", href: "/collections/mini-projector-lens", note: "Lens built in" },
    ],
  },
  {
    label: "Offroad Lights",
    href: "/collections/offroad-lights",
    allLabel: "All offroad lights",
    children: [
      { label: '3" Pods', href: "/collections/3-inch-pods" },
      { label: '4" Pods', href: "/collections/4-inch-pods" },
      { label: '4.5" Pods', href: "/collections/4-5-inch-pods" },
      { label: '5" Pods', href: "/collections/5-inch-pods" },
      { label: '7" Pods', href: "/collections/7-inch-pods" },
      { label: '9" Pods', href: "/collections/9-inch-pods" },
      { label: "Square Truck", href: "/collections/square-truck-headlights", note: "4x6, 5x7" },
      { label: "Round Truck", href: "/collections/round-truck-headlights", note: '5.75", 7"' },
    ],
  },
  { label: "Wiper Blades", href: "/collections/wiper-blades" },
  { label: "Floor Mats", href: "/collections/floor-mats" },
  { label: "Accessories", href: "/collections/accessories" },
  { label: "Become a Dealer", href: "/dealers" },
];

export const footerNav: { title: string; links: NavChild[] }[] = [
  {
    title: "Shop",
    links: [
      { label: "LED Headlights", href: "/collections/led-headlights" },
      { label: "Fog Lights", href: "/collections/fog-lights" },
      { label: "LED Auto Bulbs", href: "/collections/led-auto-bulbs" },
      { label: "Projector Lenses", href: "/collections/projector-lenses" },
      { label: "Offroad Lights", href: "/collections/offroad-lights" },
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
      { label: "Dealer locations", href: "/dealers/locations" },
      { label: "Catalogues", href: "/catalogue" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Find Your Fit", href: "/fitment" },
      { label: "Guides", href: "/guides" },
      { label: "FAQ", href: "/faq" },
      { label: "Warranty", href: "/warranty" },
      { label: "Genuine check", href: "/verify" },
      { label: "Wishlist", href: "/wishlist" },
      { label: "Compare", href: "/compare" },
      { label: "Your account", href: "/account/login" },
    ],
  },
];

export const policyNav: NavChild[] = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Shipping", href: "/shipping" },
  { label: "Refunds", href: "/refunds" },
  { label: "Cookies", href: "/cookies" },
  { label: "Accessibility", href: "/accessibility" },
];
