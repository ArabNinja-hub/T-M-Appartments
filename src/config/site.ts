import type { SiteSettings } from "@/lib/types";

/**
 * Central business defaults.
 *
 * IMPORTANT (Pre-launch rules):
 * - No fake phone numbers, WhatsApp numbers, emails, addresses, prices or reviews.
 * - Empty contact strings render explicit "to be confirmed" placeholders in the UI.
 * - `previewMode: true` displays a discreet pre-launch notice until the owner
 *   confirms real business details in /admin/settings (or via env vars).
 * - All values below can be overridden at runtime from the database settings row.
 */
export const BUSINESS_NAME = "T & M Apartments";
export const BUSINESS_SHORT_NAME = "T & M";
export const BUSINESS_LEGAL_PLACEHOLDER = "T & M Apartments (legal entity name to be confirmed)";

export function getDefaultSiteSettings(): SiteSettings {
  return {
    businessName: BUSINESS_NAME,
    phone: (process.env.NEXT_PUBLIC_PHONE_NUMBER ?? "").trim(),
    whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").trim(),
    email: (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "").trim(),
    addressLine: "",
    cityRegion: "",
    country: "",
    googleMapsEmbedUrl: "",
    googleMapsDirectionsUrl: "",
    checkInTime: "",
    checkOutTime: "",
    heroTitle: "Considered apartment stays, designed around your comfort.",
    heroSubtitle:
      "Spacious, well-appointed apartments for business travel, family visits and extended stays — with direct, personal assistance from enquiry to check-in.",
    aboutIntro:
      "T & M Apartments offers self-contained apartment accommodation for guests who value space, privacy and the convenience of a properly equipped home base.",
    responseTimeNote: "",
    previewMode: true,
    updatedAt: new Date().toISOString(),
  };
}

export const PLACEHOLDER_LABELS = {
  phone: "Phone number to be confirmed",
  whatsapp: "WhatsApp number to be confirmed",
  email: "Email address to be confirmed",
  address: "Property address & map pin to be confirmed",
  checkInOut: "To be confirmed",
} as const;

export const ENQUIRY_DISCLAIMER =
  "Submitting this form sends a booking enquiry only — it is not a confirmed reservation. We will verify availability for your dates and respond with a tailored quote before any booking is confirmed.";
