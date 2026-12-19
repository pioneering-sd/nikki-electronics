import type { ComponentType } from "react";

export interface Guide {
  slug: string;
  title: string;
  description: string;
  /** Last edited, as YYYY-MM-DD. */
  updated: string;
  load: () => Promise<{ default: ComponentType }>;
}

/** To add a guide, put an .mdx file in content/guides and a line here. */
export const guides: Guide[] = [
  {
    slug: "choose-led-headlight-bulb-size",
    title: "How to choose an LED headlight bulb size",
    description: "Find the socket code, check the space behind the lamp and know when a car needs a CANbus decoder.",
    updated: "2026-12-19",
    load: () => import("@/content/guides/choose-led-headlight-bulb-size.mdx"),
  },
  {
    slug: "headlight-bulb-socket",
    title: "Headlight bulb sockets",
    description: "A chart of the common socket codes, their bases and where cars use them.",
    updated: "2026-12-19",
    load: () => import("@/content/guides/headlight-bulb-socket.mdx"),
  },
  {
    slug: "wiper-size-and-adapter",
    title: "Wiper sizes and adapters",
    description: "How to measure a blade, what the lengths are in millimeters and how to tell the arm types apart.",
    updated: "2026-12-19",
    load: () => import("@/content/guides/wiper-size-and-adapter.mdx"),
  },
  {
    slug: "find-your-wiper-adapter",
    title: "How to find your wiper adapter",
    description: "Take the old blade off, look at the end of the arm and match it in four steps.",
    updated: "2026-12-19",
    load: () => import("@/content/guides/find-your-wiper-adapter.mdx"),
  },
  {
    slug: "silicone-vs-conventional-wiper-blades",
    title: "Silicone vs conventional wiper blades",
    description: "What each rubber is made of, how they differ in use and how to decide between them.",
    updated: "2026-12-19",
    load: () => import("@/content/guides/silicone-vs-conventional-wiper-blades.mdx"),
  },
];

export const findGuide = (slug: string) => guides.find((guide) => guide.slug === slug);
