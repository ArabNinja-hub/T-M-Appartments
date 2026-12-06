import { describe, expect, it } from "vitest";
import {
  buildTelUrl,
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  isWhatsAppConfigured,
  normalizeWhatsAppNumber,
} from "@/lib/whatsapp";

describe("WhatsApp integration", () => {
  it("normalizes international numbers and rejects incomplete placeholders", () => {
    expect(normalizeWhatsAppNumber("+260 97 123 4567")).toBe("260971234567");
    expect(normalizeWhatsAppNumber("+1 (212) 555-0199")).toBe("12125550199");
    expect(normalizeWhatsAppNumber("")).toBe("");
    expect(normalizeWhatsAppNumber("123")).toBe("");
    expect(normalizeWhatsAppNumber("0000000000")).toBe("");
    expect(isWhatsAppConfigured("To be confirmed")).toBe(false);
  });

  it("returns null URL when business WhatsApp is not yet configured", () => {
    expect(buildWhatsAppUrl("", { type: "general" })).toBeNull();
  });

  it("builds contextual apartment reservation messages", () => {
    const url = buildWhatsAppUrl("+260 97 123 4567", {
      type: "reservation",
      apartmentName: "Two-Bedroom Apartment",
      checkIn: "2026-12-20",
      checkOut: "2026-12-23",
      guests: 3,
    });
    expect(url).not.toBeNull();
    const decoded = decodeURIComponent(url!);
    expect(url!.startsWith("https://wa.me/260971234567?text=")).toBe(true);
    expect(decoded).toContain("Two-Bedroom Apartment");
    expect(decoded).toContain("Guests: 3");
    expect(decoded).toContain("enquiry, not a confirmed booking");
  });

  it("includes the enquiry reference in follow-up messages", () => {
    const message = buildWhatsAppMessage({
      type: "enquiry_followup",
      receipt: {
        reference: "TM-20261205-ABCD",
        apartmentName: "One-Bedroom Apartment",
        checkIn: "2026-12-20",
        checkOut: "2026-12-22",
        guests: 2,
        fullName: "Test Guest",
        preferredContact: "whatsapp",
        createdAt: new Date().toISOString(),
      },
    });
    expect(message).toContain("TM-20261205-ABCD");
    expect(message).toContain("Test Guest");
  });

  it("builds safe tel: links only for configured numbers", () => {
    expect(buildTelUrl("")).toBeNull();
    expect(buildTelUrl("+260 97 123 4567")).toBe("tel:+260971234567");
    expect(buildTelUrl("097 123 4567")).toBe("tel:0971234567");
  });
});
