import type { SiteSettings } from "@/lib/types";
import { getRepository } from "@/lib/db";
import { sanitizeExternalMapUrl, sanitizeGoogleMapsEmbedUrl } from "@/lib/utils";

/**
 * Loads site settings from the active repository and applies environment fallbacks
 * for contact details when the CMS fields are still blank. Sanitizes map URLs.
 */
export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const repo = await getRepository();
    const settings = await repo.getSettings();
    return {
      ...settings,
      phone: settings.phone || (process.env.NEXT_PUBLIC_PHONE_NUMBER ?? "").trim(),
      whatsapp: settings.whatsapp || (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").trim(),
      email: settings.email || (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "").trim(),
      googleMapsEmbedUrl: sanitizeGoogleMapsEmbedUrl(settings.googleMapsEmbedUrl),
      googleMapsDirectionsUrl: sanitizeExternalMapUrl(settings.googleMapsDirectionsUrl),
    };
  } catch (error) {
    console.error("[site-settings] Falling back to defaults:", error);
    const { getDefaultSiteSettings } = await import("@/config/site");
    return getDefaultSiteSettings();
  }
}

export function formatFullAddress(settings: SiteSettings): string {
  return [settings.addressLine, settings.cityRegion, settings.country]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
}

/** Readiness checklist shown in admin and used for pre-launch placeholder indicators. */
export function getMissingLaunchItems(settings: SiteSettings, hasConfirmedApartment: boolean): string[] {
  const missing: string[] = [];
  if (!settings.phone) missing.push("Phone number");
  if (!settings.whatsapp) missing.push("WhatsApp business number");
  if (!settings.email) missing.push("Contact email");
  if (!settings.addressLine || !settings.cityRegion || !settings.country) missing.push("Property address");
  if (!settings.googleMapsEmbedUrl && !settings.googleMapsDirectionsUrl) missing.push("Google Maps location link");
  if (!settings.checkInTime || !settings.checkOutTime) missing.push("Check-in / check-out times");
  if (!hasConfirmedApartment) missing.push("At least one confirmed (non-placeholder) apartment listing");
  return missing;
}
