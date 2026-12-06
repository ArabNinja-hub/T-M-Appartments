import { expect, test } from "@playwright/test";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "owner@tmapartments.local";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";

function futureDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

test.describe("admin dashboard journeys", () => {
  test.skip(!ADMIN_PASSWORD, "Requires ADMIN_PASSWORD in .env.local (local fallback mode).");

  test("rejects invalid credentials then signs in and manages enquiries end-to-end", async ({ page, request }) => {
    // Seed a deterministic enquiry through the real HTTP API first.
    const checkIn = futureDate(21);
    const checkOut = futureDate(24);
    const email = `admin-e2e-${Date.now()}@example.com`;
    const createRes = await request.post("/api/enquiries", {
      data: {
        apartmentId: "apt-sample-two-bedroom",
        checkIn,
        checkOut,
        guests: 3,
        fullName: "Admin E2E Traveller",
        email,
        phone: "+260 97 111 2233",
        preferredContact: "whatsapp",
        message: "Need an invoice for corporate stay.",
        consent: true,
        companyWebsite: "",
      },
    });
    expect(createRes.ok()).toBeTruthy();
    const created = await createRes.json();
    expect(created.ok).toBe(true);
    const reference: string = created.reference;

    await page.goto("/admin/login");
    await page.getByLabel("Password").fill("definitely-wrong-password");
    await page.getByRole("button", { name: /Sign in to Dashboard/ }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Invalid email or password" })).toBeVisible();

    await page.getByLabel("Email address").fill(ADMIN_EMAIL);
    await page.getByLabel("Password").fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: /Sign in to Dashboard/ }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Launch readiness" })).toBeVisible();

    // Open enquiries inbox and find the newly created enquiry.
    await page.getByRole("link", { name: /^Enquiries/ }).first().click();
    await expect(page).toHaveURL(/\/admin\/enquiries/);
    await page.getByRole("searchbox", { name: "Search enquiries" }).fill(reference);
    await page.getByRole("button", { name: "Search" }).click();
    await page.getByRole("link", { name: reference }).first().click();

    await expect(page.getByRole("heading", { level: 1, name: "Admin E2E Traveller" })).toBeVisible();
    await expect(page.getByText("Need an invoice for corporate stay.")).toBeVisible();

    // Guest WhatsApp reply deep link targets the guest's number.
    const guestWa = page.getByRole("link", { name: "Reply on WhatsApp" });
    await expect(guestWa).toHaveAttribute("href", /https:\/\/wa\.me\/260971112233\?text=/);

    // Update status + internal notes.
    await page.getByLabel("Enquiry status").selectOption("confirmed");
    await page.getByLabel(/Internal notes/).fill("Verified with owner; quote sent.");
    await page.getByRole("button", { name: "Save Changes" }).click();
    await expect(page.getByRole("status")).toContainText(`Enquiry ${reference} updated`);

    // Availability block lifecycle + advisory API check.
    await page.getByRole("link", { name: "Availability & Blocks" }).click();
    await page.getByLabel(/Apartment \*/).selectOption("apt-sample-two-bedroom");
    const blockStart = futureDate(40);
    const blockEnd = futureDate(43);
    await page.getByLabel(/First unavailable night/).fill(blockStart);
    await page.getByLabel(/Available again on/).fill(blockEnd);
    await page.getByLabel(/Internal reason/).fill("E2E maintenance window");
    await page.getByRole("button", { name: "Add Unavailable Period" }).click();
    await expect(page.getByText("E2E maintenance window").first()).toBeVisible();

    const availRes = await request.get(
      `/api/enquiries/availability?apartmentId=apt-sample-two-bedroom&checkIn=${futureDate(41)}&checkOut=${futureDate(42)}`,
    );
    const avail = await availRes.json();
    expect(avail.hasKnownConflict).toBe(true);

    page.once("dialog", (d) => d.accept());
    await page
     .locator("li", { hasText: "E2E maintenance window" })
      .getByRole("button", { name: "Remove block" })
      .click();
    await expect(page.getByText("E2E maintenance window")).toHaveCount(0);

    // Apartment edit triggers on-demand revalidation of the public SSG page.
    await page.getByRole("link", { name: "Apartments", exact: true }).click();
    await page
     .locator("article", { hasText: "One-Bedroom Apartment" })
      .getByRole("link", { name: "Edit listing" })
      .click();
    const summaryField = page.getByLabel(/Short summary/);
    const originalSummary = await summaryField.inputValue();
    const updatedSummary = `${originalSummary.trim().slice(0, 250)} Updated E2E.`;
    await summaryField.fill(updatedSummary);
    await page.getByRole("button", { name: "Save Apartment Changes" }).click();
    await expect(page.getByRole("status")).toContainText("Apartment updated successfully");

    await page.goto("/accommodation/one-bedroom-apartment");
    await expect(page.getByText(updatedSummary)).toBeVisible();

    // Restore original summary.
    await page.goto("/admin/apartments/apt-sample-one-bedroom");
    await page.getByLabel(/Short summary/).fill(originalSummary);
    await page.getByRole("button", { name: "Save Apartment Changes" }).click();
    await expect(page.getByRole("status")).toContainText("Apartment updated successfully");

    // Website settings save + revalidation.
    await page.getByRole("link", { name: "Website Settings" }).click();
    const responseNote = page.getByLabel(/Response time note/);
    await responseNote.fill("E2E response note check.");
    await page.getByRole("button", { name: "Save Website Settings" }).click();
    await expect(page.getByRole("status")).toContainText("Website content and contact settings saved");

    await page.goto("/contact");
    await expect(page.getByText("E2E response note check.")).toBeVisible();

    // Restore blank response note and sign out.
    await page.goto("/admin/settings");
    await page.getByLabel(/Response time note/).fill("");
    await page.getByRole("button", { name: "Save Website Settings" }).click();
    await expect(page.getByRole("status")).toContainText("saved");

    await page.getByRole("button", { name: "Sign out" }).first().click();
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});
