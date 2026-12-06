import { describe, expect, it } from "vitest";
import { enquirySubmissionSchema } from "@/lib/validation/enquiry";
import { apartmentSchema, siteSettingsSchema } from "@/lib/validation/admin";
import { addDaysISODate, toISODate } from "@/lib/utils";

function validEnquiryPayload() {
  const checkIn = addDaysISODate(toISODate(), 7);
  const checkOut = addDaysISODate(checkIn, 3);
  return {
    apartmentId: "apt-sample-two-bedroom",
    checkIn,
    checkOut,
    guests: "2",
    fullName: "  Chanda Mwila  ",
    email: "  CHANDA@Example.COM ",
    phone: "+260 97 123 4567",
    preferredContact: "whatsapp",
    message: "   ",
    consent: true,
    companyWebsite: "",
  };
}

describe("enquirySubmissionSchema", () => {
  it("accepts a valid future enquiry and normalizes values", () => {
    const result = enquirySubmissionSchema.safeParse(validEnquiryPayload());
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("chanda@example.com");
      expect(result.data.fullName).toBe("Chanda Mwila");
      expect(result.data.guests).toBe(2);
      expect(result.data.message).toBeNull();
    }
  });

  it("rejects past check-in dates", () => {
    const payload = { ...validEnquiryPayload(), checkIn: "2020-01-01", checkOut: "2020-01-03" };
    const result = enquirySubmissionSchema.safeParse(payload);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes("checkIn"))).toBe(true);
    }
  });

  it("rejects check-out on or before check-in", () => {
    const checkIn = addDaysISODate(toISODate(), 3);
    const result = enquirySubmissionSchema.safeParse({
      ...validEnquiryPayload(),
      checkIn,
      checkOut: checkIn,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes("checkOut"))).toBe(true);
    }
  });

  it("rejects impossible calendar dates", () => {
    const result = enquirySubmissionSchema.safeParse({
      ...validEnquiryPayload(),
      checkIn: "2099-02-30",
    });
    expect(result.success).toBe(false);
  });

  it("is idempotent when React Hook Form re-validates previously transformed output", () => {
    const first = enquirySubmissionSchema.safeParse({ ...validEnquiryPayload(), apartmentId: "" });
    expect(first.success).toBe(true);
    if (first.success) {
      expect(first.data.apartmentId).toBeNull();
      expect(first.data.message).toBeNull();
      const second = enquirySubmissionSchema.safeParse(first.data);
      expect(second.success).toBe(true);
    }
  });

  it("requires explicit non-confirmation consent", () => {
    const result = enquirySubmissionSchema.safeParse({
      ...validEnquiryPayload(),
      consent: false,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes("consent"))).toBe(true);
    }
  });

  it("rejects filled honeypot, invalid email, alphabetic phone, and >20 guests", () => {
    expect(enquirySubmissionSchema.safeParse({ ...validEnquiryPayload(), companyWebsite: "spam.com" }).success).toBe(false);
    expect(enquirySubmissionSchema.safeParse({ ...validEnquiryPayload(), email: "not-an-email" }).success).toBe(false);
    expect(enquirySubmissionSchema.safeParse({ ...validEnquiryPayload(), phone: "call-me-now" }).success).toBe(false);
    expect(enquirySubmissionSchema.safeParse({ ...validEnquiryPayload(), guests: 25 }).success).toBe(false);
  });
});

describe("admin schemas", () => {
  it("parses apartment form values and keeps unconfirmed rates null", () => {
    const parsed = apartmentSchema.safeParse({
      name: "Executive Studio",
      slug: "Executive Studio!",
      tagline: "City base",
      summary: "A calm studio apartment for solo travellers.",
      description: "A thoughtfully arranged studio apartment with an equipped kitchenette and workspace.",
      maxGuests: "2",
      bedrooms: "0",
      beds: "1 queen bed",
      bathrooms: "1",
      floorAreaSqm: "",
      nightlyRate: "",
      currency: "zmw",
      amenities: ["wifi", "workspace"],
      features: "Desk nook\n\nKitchenette",
      idealFor: "Business trips",
      isPublished: "true",
      isFeatured: null,
      isPlaceholder: null,
      sortOrder: "3",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.slug).toBe("executive-studio");
      expect(parsed.data.nightlyRate).toBeNull();
      expect(parsed.data.floorAreaSqm).toBeNull();
      expect(parsed.data.currency).toBe("ZMW");
      expect(parsed.data.features).toEqual(["Desk nook", "Kitchenette"]);
      expect(parsed.data.isPublished).toBe(true);
      expect(parsed.data.isPlaceholder).toBe(false);
    }
  });

  it("rejects malicious map embed URLs in settings", () => {
    const base = {
      phone: "",
      whatsapp: "",
      email: "",
      addressLine: "",
      cityRegion: "",
      country: "",
      googleMapsEmbedUrl: "https://evil.example/embed",
      googleMapsDirectionsUrl: "",
      checkInTime: "",
      checkOutTime: "",
      heroTitle: "Welcome to our apartments",
      heroSubtitle: "Comfortable self-contained stays for every trip.",
      aboutIntro: "We offer apartment accommodation.",
      responseTimeNote: "",
      previewMode: "true",
    };
    expect(siteSettingsSchema.safeParse(base).success).toBe(false);
    expect(
      siteSettingsSchema.safeParse({ ...base, googleMapsEmbedUrl: "https://www.google.com/maps/embed?pb=xyz" }).success,
    ).toBe(true);
  });
});
