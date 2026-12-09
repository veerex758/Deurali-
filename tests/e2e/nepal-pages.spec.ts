import { test, expect } from "@playwright/test";

const routes = [
  ["/nepal", "Nepal"],
  ["/nepal/destinations", "Explore Nepal"],
  ["/nepal/trekking", "Trekking"],
  ["/nepal/adventure", "Adventure"],
  ["/nepal/wildlife", "Wildlife"],
  ["/nepal/culture", "Culture"],
  ["/nepal/holidays", "holidays"],
  ["/nepal/stays", "Hotels"],
  ["/nepal/about", "About"],
  ["/nepal/contact", "Talk to Deurali"],
  ["/nepal/plan-your-trip", "Plan your Nepal trip"],
] as const;

test("every Nepal page renders with its title and no horizontal overflow on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [route, expected] of routes) {
    // External image hosts can delay the browser load event; page structure is ready at DOMContentLoaded.
    await page.goto(route, { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toContainText(expected);
    const noHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    expect(noHorizontalOverflow, "horizontal overflow on " + route).toBeTruthy();
  }
});

test("mobile Nepal navigation opens and exposes service pages", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/nepal", { waitUntil: "domcontentloaded" });
  const menu = page.locator(".np-menu summary");
  await expect(menu).toBeVisible();
  await menu.click();
  const trekkingLink = page.getByRole("link", { name: "Trekking", exact: true });
  await expect(trekkingLink).toBeVisible();
  await trekkingLink.click();
  await expect(page).toHaveURL(/\/nepal\/trekking$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Trekking");
});

test("Nepal trip enquiry displays a reference after successful submission", async ({ page }) => {
  await page.route("**/api/nepal/enquiries", async (route) => {
    await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ ok: true, reference_code: "NPL-TEST1234" }) });
  });
  await page.goto("/nepal/plan-your-trip", { waitUntil: "domcontentloaded" });
  await page.getByLabel("Full name").fill("Preview Traveller");
  await page.getByLabel("Email address").fill("preview@example.com");
  await page.getByLabel("Phone number").fill("+977 9800000000");
  await page.getByLabel("What are you interested in?").selectOption("trekking");
  await page.locator('input[name="contact_consent"]').check();
  await page.getByRole("button", { name: /Send travel enquiry/ }).click();
  await expect(page.getByRole("status")).toContainText("NPL-TEST1234");
});