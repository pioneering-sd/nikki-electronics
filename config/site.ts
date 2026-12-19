/**
 * Single source of truth for brand details.
 * Change the company name, contact details or announcement here and the whole
 * site follows. Empty strings mean "client to supply": the UI shows a marked
 * placeholder or leaves the link out.
 */
export const siteConfig = {
  companyName: "Nikki Electronics",
  brandName: "Diode",
  tagline: "Engineering Technology",
  description:
    "LED headlight and fog light bulbs, silicone wiper blades, floor mats and car accessories from Diode. Shipped internationally.",
  /** Used until `announcement` is set in the site_settings table. */
  announcement: "Ships internationally. Prices in your currency.",
  contact: {
    email: "",
    phone: "",
    /** International format, digits only. Example: 919800000000 */
    whatsapp: "",
    address: "",
    hours: "",
  },
  /** Shown on the contact page and in the support button. WhatsApp numbers: digits only. */
  departments: [
    { id: "sales", name: "Sales", about: "Prices, stock and orders", email: "", whatsapp: "" },
    { id: "dealer", name: "Dealers", about: "Trade accounts and bulk supply", email: "", whatsapp: "" },
    { id: "support", name: "Support", about: "Fitment, installation and warranty", email: "", whatsapp: "" },
  ],
  /** "Also available on". `logo` is a file in public/brand. Example: { name: "Amazon", logo: "", url: "https://..." } */
  marketplaces: [] as { name: string; logo: string; url: string }[],
  socials: {
    facebook: "",
    instagram: "",
    youtube: "",
    tiktok: "",
  },
};

export type SocialKey = keyof typeof siteConfig.socials;
