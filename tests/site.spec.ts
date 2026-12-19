import { test as plain } from "@playwright/test";
import { expect, test } from "./helpers";

test("the contact form drops a message that fills the trap", async ({ page }) => {
  await page.goto("/contact");
  const form = page.locator("form").filter({ has: page.getByLabel("Message") });
  await form.getByLabel("What is it about?").selectOption("bulk_quote");
  await form.getByLabel("Name").fill("Test Person");
  await form.getByLabel("Email").fill("test@example.com");
  await form.getByLabel("Message").fill("Do you have this in stock?");
  // People cannot reach this field. A bot that fills every input does.
  await form.locator("input[name=website]").evaluate((input: HTMLInputElement) => { input.value = "spam"; });
  await form.getByRole("button", { name: "Send message" }).click();
  // Looks the same as success, and the offline answer would be "Your details check out."
  await expect(page.getByText("Message received.")).toBeVisible();
});

test("the pack check knows a sample code and nothing else", async ({ page }) => {
  await page.goto("/verify");
  await page.getByLabel("Code on the pack").fill("nope-1234");
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.locator("[data-result=not_found]")).toBeVisible();
  await page.getByLabel("Code on the pack").fill("demo-0000-0001");
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.locator("[data-result=valid], [data-result=checked]")).toBeVisible();
});

plain("analytics wait for consent", async ({ page }) => {
  const calls: string[] = [];
  await page.route(/googletagmanager|google-analytics/, (route) => {
    calls.push(route.request().url());
    return route.abort();
  });
  await page.goto("/");
  const banner = page.getByRole("region", { name: "Cookies on this site" });
  await expect(banner).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(calls).toHaveLength(0);

  await banner.getByRole("button", { name: "Necessary only" }).click();
  await expect(banner).toBeHidden();
  await page.reload();
  await page.waitForLoadState("networkidle");
  expect(calls).toHaveLength(0);

  await page.getByRole("button", { name: "Cookie settings" }).click();
  await banner.getByRole("button", { name: "Accept all" }).click();
  await expect.poll(() => calls.length).toBeGreaterThan(0);
});

const pages = [
  "/", "/products", "/collections/led-headlights", "/compare", "/wishlist", "/fitment", "/guides", "/guides/headlight-bulb-socket",
  "/guides/wiper-size-and-adapter", "/guides/find-your-wiper-adapter", "/guides/choose-led-headlight-bulb-size",
  "/guides/silicone-vs-conventional-wiper-blades", "/dealers", "/dealers/locations", "/catalogue", "/warranty", "/verify", "/faq",
  "/contact", "/cart", "/cookies", "/accessibility",
];

for (const path of pages) {
  test(`${path} has one heading, no errors and no sideways scroll`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => message.type() === "error" && !message.text().includes("ERR_FAILED") && errors.push(message.text()));
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    // A phone widens its window to fit, so compare with the width that was asked for.
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
    expect(errors).toEqual([]);
  });
}
