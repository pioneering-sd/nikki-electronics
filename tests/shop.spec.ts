import { expect, productThatIs, test } from "./helpers";

test("switching country changes the prices and lasts", async ({ page }) => {
  await page.goto(await productThatIs(page, "in_stock"));
  const price = page.locator("#product-information .price").first();
  await expect(price).toContainText("$");
  await page.getByRole("button", { name: /country|ship to/i }).first().click();
  await page.getByPlaceholder(/country/i).last().fill("India");
  await page.getByRole("option", { name: /India/ }).first().click();
  await expect(price).toContainText("₹");
  await page.reload();
  await expect(price).toContainText("₹");
});

test("adding to the cart, with code, note and quote", async ({ page }) => {
  const product = await productThatIs(page, "in_stock");
  await page.goto(product);
  await page.locator("#product-information").getByRole("button", { name: "Add to cart" }).first().click();
  const drawer = page.getByRole("dialog", { name: /Cart/ });
  await expect(drawer).toBeVisible();
  await drawer.getByRole("link", { name: "View cart" }).click();
  await expect(page).toHaveURL(/\/cart$/);
  await expect(page.getByText("Shipping, estimated")).toBeVisible();

  await page.getByLabel("Discount code").fill("nonsense");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByText("That code does not work.")).toBeVisible();
  await page.getByLabel("Discount code").fill("demo10");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByText("DEMO10")).toBeVisible();

  await page.getByLabel("Order note").fill("Please call before delivery");
  await page.getByRole("button", { name: "Request a quote" }).click();
  const quote = page.getByRole("dialog", { name: "Request a quote" });
  await expect(quote.getByLabel(/Anything we should know/)).toHaveValue("Please call before delivery");
  await quote.getByLabel("Name").fill("Test Person");
  await quote.getByLabel("Email").fill("test@example.com");
  await quote.getByRole("button", { name: "Send request" }).click();
  await expect(quote.getByText(/Quote requested|Your details check out/)).toBeVisible();

  await page.goto(product);
  await expect(page.getByText("(1 in cart)")).toBeVisible();
});

test("wishlist keeps a part until it is removed", async ({ page }) => {
  await page.goto(await productThatIs(page, "in_stock"));
  const name = await page.getByRole("heading", { level: 1 }).innerText();
  await page.getByRole("button", { name: "Wishlist", exact: true }).click();
  await page.goto("/wishlist");
  await expect(page.getByRole("heading", { name })).toBeVisible();
  await page.getByRole("button", { name: `Remove ${name}` }).click();
  await expect(page.getByText("Nothing saved yet.")).toBeVisible();
});

test("compare marks the rows that differ and works from its link", async ({ page }) => {
  await page.goto("/products?category=led-headlights");
  const hrefs = await page.locator("article h3 a").evaluateAll((links) => links.slice(0, 2).map((link) => link.getAttribute("href")!));
  for (const href of hrefs) {
    await page.goto(href);
    await page.getByRole("button", { name: "Compare", exact: true }).click();
  }
  await page.goto("/compare");
  await expect(page).toHaveURL(/items=/);
  await expect(page.locator("thead th")).toHaveCount(2);
  await expect(page.getByRole("rowheader", { name: /differs/ }).first()).toBeVisible();

  const shared = page.url();
  await page.evaluate(() => localStorage.clear());
  await page.goto(shared);
  await expect(page.locator("thead th")).toHaveCount(2);
  await page.getByRole("button", { name: /^Remove/ }).first().click();
  await expect(page.locator("thead th")).toHaveCount(1);
});

test("search suggests products while typing and opens one with the keyboard", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Search by socket/ }).filter({ visible: true }).click();
  const input = page.getByRole("combobox", { name: "Search products" });
  await input.fill("H7");
  await expect(page.getByRole("option").filter({ has: page.locator(".price") }).first()).toBeVisible();
  await expect(page.getByRole("option", { name: /See all results/ })).toBeVisible();
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/search\?q=H7/);
});

test("a sold-out option offers a notice", async ({ page }) => {
  await page.goto(await productThatIs(page, "out_of_stock"));
  const form = page.getByRole("form", { name: "Back in stock notice" });
  await form.getByRole("button", { name: "Notify me" }).click();
  await expect(form.getByText("Enter your email address.")).toBeVisible();
  await form.getByLabel("Email address").fill("test@example.com");
  await form.getByRole("button", { name: "Notify me" }).click();
  await expect(page.getByText(/We will email you once|nothing was sent/)).toBeVisible();
});

test("find your fit goes from car to matching parts", async ({ page }) => {
  await page.goto("/fitment");
  await page.getByLabel("Make").selectOption("Sample Motors");
  await page.getByLabel("Model").selectOption("Hatch One");
  await page.getByLabel("Year").selectOption("2015");
  await page.getByRole("button", { name: "Show parts" }).click();
  await expect(page.getByRole("heading", { name: "Sample Motors Hatch One, 2015" })).toBeVisible();
  await expect(page.getByText("Always confirm fitment for your vehicle.")).toBeVisible();
  await page.getByRole("link", { name: /Headlight, low beam/ }).click();
  await expect(page).toHaveURL(/led-headlights\?size=H4/);
});
