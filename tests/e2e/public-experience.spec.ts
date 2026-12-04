import { test, expect } from "@playwright/test";

test("homepage renders its primary story and correctly sized hero image", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Some journeys");
  await expect(page.getByRole("link", { name: /Plan your journey/i })).toBeVisible();

  const hero = page.locator(".hero-image");
  await expect(hero).toBeVisible();
  const box = await hero.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeGreaterThan(300);
  expect(box!.height).toBeGreaterThan(400);
  await expect(hero.locator("img")).toHaveAttribute("alt", "Himalayan mountain landscape in Nepal");
});

test("main public routes render without an application error", async ({ page }) => {
  const routes = [
    "/flights",
    "/nepal-holidays",
    "/other-holidays",
    "/about-us",
    "/contact",
    "/faqs",
    "/privacy",
    "/terms"
  ];

  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.status(), route + " should respond successfully").toBe(200);
    await expect(page.locator("main h1, main h2").first(), route + " should render page content").toBeVisible();
  }
});

test("destination cards and enquiry journey provide clear next steps", async ({ page }) => {
  await page.goto("/");
  const nepalCard = page.getByRole("link", { name: /Explore Nepal travel inspiration/i });
  await nepalCard.scrollIntoViewIfNeeded();
  await expect(nepalCard).toBeVisible();
  await expect(page.getByRole("heading", { name: /Clear steps/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /Make a flight enquiry/i })).toBeVisible();
});

test("flight form enforces required details and dependent travel dates", async ({ page }) => {
  await page.goto("/flights");
  const form = page.locator("form.enquiry-form");
  await expect(form).toBeVisible();
  const origin = form.locator('input[name="origin"]');
  const departure = form.locator('input[name="departure_date"]');
  const returnDate = form.locator('input[name="return_date"]');

  await expect(origin).toHaveAttribute("required", "");
  await expect(form.locator('input[name="email"]')).toHaveAttribute("type", "email");
  await departure.fill("2027-02-10");
  await expect(returnDate).toHaveAttribute("min", "2027-02-10");
  await expect(form.locator('input[name="contact_consent"]')).toHaveAttribute("required", "");
});

test("FAQ answers expand and collapse accessibly", async ({ page }) => {
  await page.goto("/faqs");
  const answer = page.locator("details.faq-item").filter({ hasText: "Can I book or pay for a ticket on this website?" });
  await expect(answer).toBeVisible();
  await expect(answer).not.toHaveAttribute("open", "");
  await answer.locator("summary").click();
  await expect(answer).toHaveAttribute("open", "");
  await expect(answer.getByText(/does not take payment/i)).toBeVisible();
});

test("unknown paths use the branded not-found recovery page", async ({ page }) => {
  const response = await page.goto("/this-route-is-not-on-the-map");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Looks like this");
  await expect(page.getByRole("link", { name: /Back to homepage/i })).toBeVisible();
});

test("admin pages redirect unauthenticated visitors to staff login", async ({ page }) => {
  const response = await page.goto("/admin");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveURL(/\/login(?:\?|$)/);
  await expect(page.getByRole("heading", { name: "Welcome back." })).toBeVisible();
  await expect(page.getByLabel("Email address")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
});

test("invalid enquiries are rejected and missing backend configuration fails gracefully", async ({ request }) => {
  const invalid = await request.post("/api/enquiries", { data: { enquiry_type: "flight" } });
  expect(invalid.status()).toBe(400);
  const invalidBody = await invalid.json();
  expect(invalidBody.error).toBeTruthy();

  const validButUnconfigured = await request.post("/api/enquiries", {
    data: {
      enquiry_type: "flight",
      name: "QA Test Customer",
      email: "qa-test@example.invalid",
      phone: "+44 7700 900123",
      contact_consent: "yes",
      origin: "London Heathrow",
      destination: "Kathmandu",
      departure_date: "2027-02-10",
      return_date: "2027-02-24",
      journey_type: "return",
      adults: "1",
      children: "0",
      infants: "0",
      travel_class: "Economy"
    }
  });
  expect(validButUnconfigured.status()).toBe(503);
  expect((await validButUnconfigured.json()).error).toMatch(/being configured/i);
});

test("oversized enquiries and unconfigured AI chat return safe errors", async ({ request }) => {
  const oversized = await request.post("/api/enquiries", {
    data: { message: "x".repeat(21_000) }
  });
  expect(oversized.status()).toBe(413);

  const assistant = await request.post("/api/assistant", {
    data: { message: "Can you help me with a Nepal flight?" }
  });
  expect(assistant.status()).toBe(503);
  expect((await assistant.json()).error).toMatch(/travel assistant is being connected/i);
});

test("mobile navigation opens, traps focus, closes with Escape and navigates", async ({ page }) => {
  test.skip(test.info().project.name !== "mobile-chromium", "Mobile-only interaction test.");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.locator(".menu-toggle");
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-label", "Open menu");
  await toggle.click();

  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await expect(nav).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(toggle).toHaveAttribute("aria-label", "Close menu");
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe("hidden");

  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-label", "Open menu");
  await expect(page.getByRole("navigation", { name: "Main navigation" })).not.toBeVisible();

  await toggle.click();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Nepal", exact: true }).click();
  await expect(page).toHaveURL(/\/nepal-holidays$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Nepal is more than");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");

  const noHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  expect(noHorizontalOverflow).toBe(true);
});
