import { z } from "zod";
import { isValidISODate, toISODate } from "@/lib/utils";

const optionalIsoDate = z
  .string()
  .optional()
  .refine((v) => !v || isValidISODate(v), "Enter a valid date.");

const requiredIsoDate = z
  .string({ error: "Please select a date." })
  .min(1, "Please select a date.")
  .refine(isValidISODate, "Enter a valid calendar date.");

export const quickEnquirySchema = z
  .object({
    checkIn: optionalIsoDate,
    checkOut: optionalIsoDate,
    guests: z.coerce.number().int().min(1).max(20).optional(),
    apartmentSlug: z.string().max(80).optional(),
  })
  .refine(
    (data) => !data.checkIn || !data.checkOut || data.checkOut > data.checkIn,
    { message: "Check-out must be after check-in.", path: ["checkOut"] },
  );

export const enquirySubmissionSchema = z
  .object({
    // Accept null as well so re-validating previously transformed RHF values is idempotent.
    apartmentId: z
      .union([z.string().max(64), z.null()])
      .optional()
      .transform((v) => (v && v.trim() ? v.trim() : null)),
    checkIn: requiredIsoDate,
    checkOut: requiredIsoDate,
    guests: z.coerce
      .number({ error: "Enter the number of guests." })
      .int("Guest count must be a whole number.")
      .min(1, "At least 1 guest is required.")
      .max(20, "For groups larger than 20, please mention your group size in the message."),
    fullName: z
      .string()
      .trim()
      .min(2, "Please enter your full name.")
      .max(100, "Name must be 100 characters or fewer."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.email("Please enter a valid email address.").max(160, "Email is too long.")),
    phone: z
      .string()
      .trim()
      .min(7, "Please enter a reachable phone or WhatsApp number (with country code).")
      .max(25, "Phone number is too long.")
      .regex(/^[+()\-.\s\d]+$/, "Phone number may only contain digits, spaces and + ( ) - ."),
    preferredContact: z.enum(["whatsapp", "phone", "email"], {
      error: "Choose how you would prefer us to contact you.",
    }),
    message: z
      .union([z.string().trim().max(1500, "Message must be 1,500 characters or fewer."), z.null()])
      .optional()
      .transform((v) => (v ? v : null)),
    consent: z.literal(true, {
      error: "Please confirm you understand this is an enquiry subject to availability.",
    }),
    /** Honeypot: real users never see or fill this field. */
    companyWebsite: z.string().max(0).optional().or(z.literal("")),
    /** Client mount timestamp (ms) for basic bot time-trap. */
    formStartedAt: z.coerce.number().optional(),
  })
  .superRefine((data, ctx) => {
    const today = toISODate();
    if (isValidISODate(data.checkIn) && data.checkIn < today) {
      ctx.addIssue({
        code: "custom",
        path: ["checkIn"],
        message: "Check-in cannot be in the past.",
      });
    }
    if (
      isValidISODate(data.checkIn) &&
      isValidISODate(data.checkOut) &&
      data.checkOut <= data.checkIn
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["checkOut"],
        message: "Check-out must be at least one night after check-in.",
      });
    }
    if (
      isValidISODate(data.checkIn) &&
      isValidISODate(data.checkOut) &&
      data.checkOut > data.checkIn
    ) {
      const nights =
        (Date.parse(`${data.checkOut}T00:00:00Z`) - Date.parse(`${data.checkIn}T00:00:00Z`)) /
        86_400_000;
      if (nights > 365) {
        ctx.addIssue({
          code: "custom",
          path: ["checkOut"],
          message: "For stays over 365 nights, please contact us directly.",
        });
      }
    }
  });

export type EnquirySubmissionInput = z.input<typeof enquirySubmissionSchema>;
export type EnquirySubmissionData = z.output<typeof enquirySubmissionSchema>;

/** Flatten Zod errors into a field->first-message map for API consumers. */
export function flattenFieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
