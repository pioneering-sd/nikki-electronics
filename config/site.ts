/**
 * Single source of truth for brand details.
 * Change the company name, contact details or announcement here and the whole
 * site follows. Empty strings mean "client to supply": the UI shows a marked
 * placeholder or an "Available soon" message instead of a broken link.
 */
export const siteConfig = {
  companyName: "Nikki Electronics",
  brandName: "Diode",
  tagline: "Engineering Technology",
  description:
    "LED headlight and fog light bulbs, silicone wiper blades, floor mats and car accessories from Diode. Shipped internationally.",
  announcement: "Lighting, wipers and floor mats, shipped internationally",
  contact: {
    email: "",
    phone: "",
    /** International format, digits only. Example: 919800000000 */
    whatsapp: "",
    address: "",
    hours: "",
  },
  socials: {
    facebook: "",
    instagram: "",
    youtube: "",
    tiktok: "",
  },
} as const;

export type SocialKey = keyof typeof siteConfig.socials;
