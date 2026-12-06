import { expect, test } from "@playwright/test";

function futureDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

test("homepage renders value proposition, honest pricing and no public admin links", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Considered apartment stays");
  await expect(page.getByText("Pre-launch preview:")).toBeVisible();
  await expect(page.getByText("Price on enquiry").first()).toBeVisible();

  // Admin functionality must never be linked in public navigation or footer.
  const publicAdminLinks = await page.locator('header a[href^="/admin"], footer a[href^="/admin"]').count();
  expect(publicAdminLinks).toBe(0);

  // No fabricated star ratings or review counts.
  await expect(page.getByText(/\b\d+(\.\d+)?\s*\/\s*5\b/)).toHaveCount(0);
});

test("accommodation filter, apartment detail gallery lightbox and contextual WhatsApp fallback", async ({ page }) => {
  await page.goto("/accommodation");
  await expect(page.getByRole("heading", { name: "One-Bedroom Apartment" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Two-Bedroom Apartment" })).toBeVisible();

  await page.getByRole("button", { name: "Solo & couples (1–2)" }).click();
  await expect(page.getByRole("heading", { name: "One-Bedroom Apartment" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Two-Bedroom Apartment" })).toHaveCount(0);

  await page.goto("/accommodation/two-bedroom-apartment");
  await expect(page.getByRole("heading", { level: 1, name: "Two-Bedroom Apartment" })).toBeVisible();
  await expect(page.locator("#main-content").getByText("Up to 4 guests").first()).toBeVisible();

  // Open lightbox and navigate with keyboard.
  await page.getByRole("button", { name: /View all \d+ photos/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("1 / 3")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByText("2 / 3")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  // WhatsApp fallback dialog when business number is not yet configured (apartment-specific CTA).
  const waButton = page
    .locator(
      '#main-content [data-whatsapp-context="reservation"]:visible, #main-content [data-whatsapp-context="apartment_info"]:visible',
    )
    .first();
  if (await waButton.count()) {
    await waButton.click();
    const waDialog = page.getByRole("dialog", { name: /Message T & M Apartments on WhatsApp/ });
    await expect(waDialog).toBeVisible();
    await expect(waDialog).toContainText("Two-Bedroom Apartment");
    await page.keyboard.press("Escape");
    await expect(waDialog).toHaveCount(0);
  }
});

test("booking enquiry validates capacity, submits, and shows non-confirmation receipt", async ({ page }) => {
  await page.goto("/enquire?apartment=apt-sample-one-bedroom");
  await expect(page.getByLabel(/Apartment preference/)).toHaveValue("apt-sample-one-bedroom");

  // Empty submit surfaces accessible validation summary.
  await page.getByRole("button", { name: "Submit Booking Enquiry" }).click();
  await expect(page.getByRole("alert").first()).toContainText("highlighted fields");

  const checkIn = futureDate(14);
  const checkOut = futureDate(17);
  await page.getByLabel(/Check-in/).fill(checkIn);
  await page.getByLabel(/Check-out/).fill(checkOut);
  await page.getByLabel(/Number of guests/).fill("5");
  await page.getByLabel(/Full name/).fill("E2E Guest Playwright");
  await page.getByLabel(/Email address/).fill(`e2e-${Date.now()}@example.com`);
  await page.getByLabel(/Phone \/ WhatsApp/).fill("+260 96 000 1122");
  await page.getByLabel(/I understand this is a booking enquiry/).check();

  await page.getByRole("button", { name: "Submit Booking Enquiry" }).click();
  await expect(page.getByRole("alert").first()).toContainText("sleeps up to 2");

  await page.getByLabel(/Number of guests/).fill("2");
  await page.getByRole("button", { name: "Submit Booking Enquiry" }).click();

  await expect(page).toHaveURL(/\/enquire\/confirmation\?ref=TM-\d{8}-[A-Z2-9]{4}/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("We've received your request");
  await expect(page.getByText("This is not a confirmed reservation yet.")).toBeVisible();
  await expect(page.locator("#main-content").getByText("One-Bedroom Apartment")).toBeVisible();

  const ref = (await page.getByTestId("enquiry-reference").textContent())!.trim();
  expect(ref).toMatch(/^TM-\d{8}-[A-Z2-9]{4}$/);

  // Receipt survives page reload from database persistence.
  await page.reload();
  await expect(page.getByTestId("enquiry-reference")).toHaveText(ref);
});

test("unauthenticated visitors are redirected away from admin routes", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login\?next=/);
  await page.goto("/admin/enquiries");
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(page.getByRole("heading", { name: "Owner & manager sign-in" })).toBeVisible();
});

test("mobile navigation drawer opens, traps focus and navigates", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Mobile-only drawer journey");
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  const drawer = page.getByRole("dialog", { name: "Site navigation" });
  await expect(drawer).toBeVisible();
  await expect(page.getByRole("button", { name: "Close navigation menu" })).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);

  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await page.getByRole("dialog", { name: "Site navigation" }).getByRole("link", { name: "Gallery" }).click();
  await expect(page).toHaveURL(/\/gallery$/);
  await expect(page.getByRole("dialog", { name: "Site navigation" })).toHaveCount(0);
});
