import { getRepository } from "@/lib/db";
import { getSiteSettings } from "@/lib/site-content";
import type { PublicEnquiryReceipt } from "@/lib/types";
import { enquirySubmissionSchema, flattenFieldErrors } from "@/lib/validation/enquiry";
import { notifyNewEnquiry } from "./notifications";
import { computeDedupeHash, generateEnquiryReference } from "./reference";

export type EnquirySubmitResult =
  | {
      ok: true;
      reference: string;
      receipt: PublicEnquiryReceipt;
      duplicate: boolean;
      hasKnownConflict: boolean;
    }
  | {
      ok: false;
      error: string;
      fieldErrors?: Record<string, string>;
    };

export const OPEN_APARTMENT_LABEL = "Open to recommendations (any suitable apartment)";

export async function submitBookingEnquiry(rawInput: unknown): Promise<EnquirySubmitResult> {
  const parsed = enquirySubmissionSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please review the highlighted fields and try again.",
      fieldErrors: flattenFieldErrors(parsed.error),
    };
  }

  const data = parsed.data;

  // Honeypot: bots filling hidden inputs are silently dropped without storing PII.
  if (data.companyWebsite) {
    return {
      ok: false,
      error: "Your enquiry could not be submitted automatically. Please contact us directly.",
    };
  }

  const repo = await getRepository();
  let apartmentName = OPEN_APARTMENT_LABEL;
  let hasKnownConflict = false;

  if (data.apartmentId) {
    const apartment = await repo.getApartmentById(data.apartmentId);
    if (!apartment || !apartment.isPublished) {
      return {
        ok: false,
        error: "The selected apartment is no longer listed. Please choose another option or select 'Open to recommendations'.",
        fieldErrors: { apartmentId: "Selected apartment is unavailable for enquiries." },
      };
    }
    if (data.guests > apartment.maxGuests) {
      return {
        ok: false,
        error: `${apartment.name} accommodates up to ${apartment.maxGuests} guests. Choose a larger apartment or select 'Open to recommendations' and tell us about your group.`,
        fieldErrors: {
          guests: `Maximum ${apartment.maxGuests} guests for ${apartment.name}.`,
        },
      };
    }
    apartmentName = apartment.name;
    hasKnownConflict = await repo.hasAvailabilityConflict(apartment.id, data.checkIn, data.checkOut);
  }

  const dedupeHash = computeDedupeHash(data);
  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const existing = await repo.findRecentDuplicate(dedupeHash, tenMinutesAgo);
  if (existing) {
    return {
      ok: true,
      reference: existing.reference,
      duplicate: true,
      hasKnownConflict,
      receipt: {
        reference: existing.reference,
        apartmentName: existing.apartmentName,
        checkIn: existing.checkIn,
        checkOut: existing.checkOut,
        guests: existing.guests,
        fullName: existing.fullName,
        preferredContact: existing.preferredContact,
        createdAt: existing.createdAt,
      },
    };
  }

  let saved = null;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const reference = generateEnquiryReference();
    try {
      saved = await repo.createEnquiry({
        ...data,
        reference,
        apartmentName,
        dedupeHash,
      });
      break;
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (/unique|duplicate/i.test(msg) && attempt < 4) continue;
      console.error("[enquiries] Failed to persist enquiry:", error);
      return {
        ok: false,
        error: "We could not save your enquiry right now. Please try again in a moment or reach us on WhatsApp.",
      };
    }
  }

  if (!saved) {
    return { ok: false, error: "Unable to generate an enquiry reference. Please try again." };
  }

  // Dispatch emails after persistence — email outages must never lose a guest enquiry.
  try {
    const settings = await getSiteSettings();
    await notifyNewEnquiry(saved, settings);
  } catch (error) {
    console.error(`[enquiries] Notification error for ${saved.reference}:`, error);
  }

  return {
    ok: true,
    reference: saved.reference,
    duplicate: false,
    hasKnownConflict,
    receipt: {
      reference: saved.reference,
      apartmentName: saved.apartmentName,
      checkIn: saved.checkIn,
      checkOut: saved.checkOut,
      guests: saved.guests,
      fullName: saved.fullName,
      preferredContact: saved.preferredContact,
      createdAt: saved.createdAt,
    },
  };
}
