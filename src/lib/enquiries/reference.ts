import { createHash, randomInt } from "node:crypto";
import type { EnquirySubmissionData } from "@/lib/validation/enquiry";

// Excludes visually ambiguous characters (0, O, 1, I) so references are easy to read over the phone.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateEnquiryReference(
  date: Date = new Date(),
  random: () => number = () => randomInt(0, ALPHABET.length),
): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  let suffix = "";
  for (let i = 0; i < 4; i += 1) {
    suffix += ALPHABET[random() % ALPHABET.length];
  }
  return `TM-${yyyy}${mm}${dd}-${suffix}`;
}

export function isValidEnquiryReference(value: string): boolean {
  return /^TM-\d{8}-[A-Z2-9]{4}$/.test(value);
}

export function computeDedupeHash(data: EnquirySubmissionData): string {
  const canonical = [
    data.email.toLowerCase(),
    data.apartmentId ?? "any",
    data.checkIn,
    data.checkOut,
    String(data.guests),
    data.fullName.trim().toLowerCase().replace(/\s+/g, " "),
  ].join("|");
  return createHash("sha256").update(canonical).digest("hex");
}
