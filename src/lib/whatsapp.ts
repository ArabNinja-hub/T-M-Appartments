import type { BookingEnquiry, PublicEnquiryReceipt } from "@/lib/types";
import { formatDisplayDate } from "@/lib/utils";

export type WhatsAppContext =
  | { type: "general" }
  | { type: "apartment_info"; apartmentName: string }
  | {
      type: "reservation";
      apartmentName: string;
      checkIn?: string;
      checkOut?: string;
      guests?: number;
    }
  | { type: "enquiry_followup"; receipt: PublicEnquiryReceipt | BookingEnquiry };

/** Normalize an international number to digits only (wa.me requirement). Returns "" if incomplete. */
export function normalizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/[^\d]/g, "");
  // International E.164 without '+': 8 to 15 digits. Anything shorter is treated as unconfigured.
  if (digits.length < 8 || digits.length > 15) return "";
  if (/^0+$/.test(digits)) return "";
  return digits;
}

export function isWhatsAppConfigured(raw: string): boolean {
  return normalizeWhatsAppNumber(raw) !== "";
}

export function buildWhatsAppMessage(context: WhatsAppContext): string {
  switch (context.type) {
    case "general":
      return [
        "Hello T & M Apartments,",
        "",
        "I would like to ask about your apartments and availability. Could you please share more information?",
      ].join("\n");
    case "apartment_info":
      return [
        "Hello T & M Apartments,",
        "",
        `I am interested in the *${context.apartmentName}*. Could you please share rates, availability and more details?`,
      ].join("\n");
    case "reservation": {
      const lines = [
        "Hello T & M Apartments,",
        "",
        `I would like to enquire about a stay in the *${context.apartmentName}*.`,
      ];
      if (context.checkIn) lines.push(`Check-in: ${formatDisplayDate(context.checkIn)}`);
      if (context.checkOut) lines.push(`Check-out: ${formatDisplayDate(context.checkOut)}`);
      if (context.guests) lines.push(`Guests: ${context.guests}`);
      lines.push("", "Please confirm availability and a quote. I understand this is an enquiry, not a confirmed booking.");
      return lines.join("\n");
    }
    case "enquiry_followup": {
      const r = context.receipt;
      return [
        "Hello T & M Apartments,",
        "",
        `I have just submitted booking enquiry *${r.reference}* via your website.`,
        `Apartment: ${r.apartmentName}`,
        `Dates: ${formatDisplayDate(r.checkIn)} to ${formatDisplayDate(r.checkOut)}`,
        `Guests: ${r.guests}`,
        `Name: ${r.fullName}`,
        "",
        "Please let me know once you have checked availability.",
      ].join("\n");
    }
  }
}

export function buildWhatsAppUrl(rawNumber: string, context: WhatsAppContext): string | null {
  const number = normalizeWhatsAppNumber(rawNumber);
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(buildWhatsAppMessage(context))}`;
}

/** Normalizes telephone numbers for tel: links; returns null when unconfigured. */
export function buildTelUrl(rawPhone: string): string | null {
  const trimmed = rawPhone.trim();
  if (!trimmed) return null;
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/[^\d]/g, "");
  if (digits.length < 7 || digits.length > 15 || /^0+$/.test(digits)) return null;
  return `tel:${hasPlus ? "+" : ""}${digits}`;
}
