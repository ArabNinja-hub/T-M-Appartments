import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { submitBookingEnquiry } from "@/lib/enquiries/service";
import { LocalRepository } from "@/lib/db/local/repository";
import { validateAndStoreImage } from "@/lib/storage";
import { addDaysISODate, toISODate } from "@/lib/utils";

let tempDir = "";

beforeEach(() => {
  tempDir = mkdtempSync(path.join(os.tmpdir(), "tm-test-"));
  process.env.TM_DATA_DIR = tempDir;
  process.env.TM_SQLITE_PATH = path.join(tempDir, "test.db");
  process.env.RESEND_API_KEY = "";
});

afterEach(() => {
  const db = globalThis.__tmSqliteConnections?.get(process.env.TM_SQLITE_PATH!);
  db?.close();
  globalThis.__tmSqliteConnections?.delete(process.env.TM_SQLITE_PATH!);
  delete process.env.TM_SQLITE_PATH;
  delete process.env.TM_DATA_DIR;
  if (tempDir) rmSync(tempDir, { recursive: true, force: true });
});

function enquiryInput(overrides: Record<string, unknown> = {}) {
  const checkIn = addDaysISODate(toISODate(), 10);
  const checkOut = addDaysISODate(checkIn, 4);
  return {
    apartmentId: "apt-sample-two-bedroom",
    checkIn,
    checkOut,
    guests: 3,
    fullName: "Mutinta Banda",
    email: "mutinta@example.com",
    phone: "+260 96 555 0100",
    preferredContact: "whatsapp",
    message: "Arriving in the afternoon.",
    consent: true,
    companyWebsite: "",
    ...overrides,
  };
}

describe("end-to-end enquiry service (local repository)", () => {
  it("persists a valid enquiry and returns a public-safe receipt", async () => {
    const result = await submitBookingEnquiry(enquiryInput());
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.reference).toMatch(/^TM-\d{8}-[A-Z2-9]{4}$/);
    expect(result.receipt.apartmentName).toBe("Two-Bedroom Apartment");
    expect(result.duplicate).toBe(false);

    const repo = new LocalRepository();
    const all = await repo.listEnquiries();
    expect(all).toHaveLength(1);
    expect(all[0].status).toBe("new");

    const receipt = await repo.getPublicReceiptByReference(result.reference);
    expect(receipt).not.toBeNull();
    expect(receipt).not.toHaveProperty("email");
    expect(receipt).not.toHaveProperty("phone");
    expect(receipt).not.toHaveProperty("internalNotes");
    expect(receipt).not.toHaveProperty("status");
  });

  it("enforces apartment guest capacity server-side", async () => {
    const result = await submitBookingEnquiry(
      enquiryInput({ apartmentId: "apt-sample-one-bedroom", guests: 4 }),
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors?.guests).toContain("Maximum 2 guests");
    }
    expect(await new LocalRepository().listEnquiries()).toHaveLength(0);
  });

  it("deduplicates accidental double submissions within 10 minutes", async () => {
    const first = await submitBookingEnquiry(enquiryInput());
    const second = await submitBookingEnquiry(enquiryInput());
    expect(first.ok && second.ok).toBe(true);
    if (first.ok && second.ok) {
      expect(second.reference).toBe(first.reference);
      expect(second.duplicate).toBe(true);
    }
    expect(await new LocalRepository().listEnquiries()).toHaveLength(1);
  });

  it("blocks honeypot spam without writing to the database", async () => {
    const result = await submitBookingEnquiry(enquiryInput({ companyWebsite: "http://spam.example" }));
    expect(result.ok).toBe(false);
    expect(await new LocalRepository().listEnquiries()).toHaveLength(0);
  });

  it("rejects unpublished apartments", async () => {
    const repo = new LocalRepository();
    const apt = await repo.getApartmentById("apt-sample-two-bedroom");
    await repo.updateApartment(apt!.id, {
      id: apt!.id,
      name: apt!.name,
      slug: apt!.slug,
      tagline: apt!.tagline,
      summary: apt!.summary,
      description: apt!.description,
      maxGuests: apt!.maxGuests,
      bedrooms: apt!.bedrooms,
      beds: apt!.beds,
      bathrooms: apt!.bathrooms,
      floorAreaSqm: apt!.floorAreaSqm,
      nightlyRate: apt!.nightlyRate,
      currency: apt!.currency,
      amenities: apt!.amenities,
      features: apt!.features,
      idealFor: apt!.idealFor,
      isFeatured: apt!.isFeatured,
      isPublished: false,
      isPlaceholder: apt!.isPlaceholder,
      sortOrder: apt!.sortOrder,
    });
    const result = await submitBookingEnquiry(enquiryInput());
    expect(result.ok).toBe(false);
  });

  it("flags overlapping blocked periods while treating checkout day as free", async () => {
    const repo = new LocalRepository();
    const checkIn = addDaysISODate(toISODate(), 10);
    await repo.addAvailabilityBlock({
      apartmentId: "apt-sample-two-bedroom",
      startDate: addDaysISODate(checkIn, 1),
      endDate: addDaysISODate(checkIn, 3),
      reason: "Direct booking",
    });

    const result = await submitBookingEnquiry(enquiryInput());
    expect(result.ok && result.hasKnownConflict).toBe(true);

    // [checkOut, checkOut+2) starts on the previous guest's checkout day -> no conflict.
    expect(
      await repo.hasAvailabilityConflict(
        "apt-sample-two-bedroom",
        addDaysISODate(checkIn, 3),
        addDaysISODate(checkIn, 5),
      ),
    ).toBe(false);
    expect(
      await repo.hasAvailabilityConflict(
        "apt-sample-two-bedroom",
        addDaysISODate(checkIn, 2),
        addDaysISODate(checkIn, 4),
      ),
    ).toBe(true);
  });
});

describe("apartment, image & status management", () => {
  it("creates apartments, enforces unique slugs, and preserves only one cover image", async () => {
    const repo = new LocalRepository();
    expect(await repo.isSlugTaken("one-bedroom-apartment")).toBe(true);

    const img1 = await repo.addImage({
      apartmentId: "apt-sample-one-bedroom",
      url: "/uploads/00000000-0000-0000-0000-000000000001.jpg",
      alt: "Living room view",
      category: "living",
      isCover: true,
      isPlaceholder: false,
    });
    expect(img1.isCover).toBe(true);

    const refreshed = await repo.getApartmentById("apt-sample-one-bedroom");
    const covers = refreshed!.images.filter((i) => i.isCover);
    expect(covers).toHaveLength(1);
    expect(covers[0].id).toBe(img1.id);
    expect(refreshed!.images[0].id).toBe(img1.id);
  });

  it("updates enquiry status and dashboard counts", async () => {
    const repo = new LocalRepository();
    await submitBookingEnquiry(enquiryInput());
    const [enquiry] = await repo.listEnquiries();
    const updated = await repo.updateEnquiry(enquiry.id, "confirmed", "Quoted directly");
    expect(updated?.status).toBe("confirmed");
    const stats = await repo.getDashboardStats();
    expect(stats.confirmedEnquiries).toBe(1);
    expect(stats.upcomingArrivals).toBe(1);
    expect(stats.newEnquiries).toBe(0);
  });

  it("rejects HTML/SVG polyglot uploads disguised as JPEG and stores genuine PNG signatures", async () => {
    const malicious = new File(['<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'], "fake.jpg", {
      type: "image/jpeg",
    });
    await expect(validateAndStoreImage(malicious)).rejects.toThrow(/Unsupported image file/);

    const pngHeader = Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      Buffer.alloc(64, 1),
    ]);
    const genuine = new File([new Uint8Array(pngHeader)], "pixel.png", { type: "image/png" });
    const stored = await validateAndStoreImage(genuine);
    expect(stored.url).toMatch(/^\/uploads\/[a-f0-9-]{36}\.png$/);
  });
});
