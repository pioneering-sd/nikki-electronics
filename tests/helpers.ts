import { test as base, expect, type Page } from "@playwright/test";

/** Answers the cookie question first, so the banner is not in the way. */
export const test = base.extend({
  page: async ({ page, baseURL }, run) => {
    await page.context().addCookies([{ name: "diode-consent", value: "a0m0", url: baseURL! }]);
    await page.route(/googletagmanager|google-analytics|connect\.facebook/, (route) => route.abort());
    await run(page);
  },
});

/** The page of a real option from the catalogue under test, read from its shopping feed. */
export async function productThatIs(page: Page, availability: "in_stock" | "out_of_stock"): Promise<string> {
  const response = await page.request.get("/feeds/google-merchant.xml");
  const item = (await response.text()).split("<item>").slice(1).find((text) => text.includes(`<g:availability>${availability}<`));
  const link = item && /<g:link>([^<]+)</.exec(item)?.[1];
  expect(link, `the catalogue needs one option that is ${availability}`).toBeTruthy();
  const url = new URL(link!.replaceAll("&amp;", "&"));
  return url.pathname + url.search;
}

export { expect };
