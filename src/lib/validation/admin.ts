import { z } from "zod";
import { isValidISODate, sanitizeExternalMapUrl, sanitizeGoogleMapsEmbedUrl, slugify } from "@/lib/utils";

const stringList = z
  .union([z.string(), z.array(z.string())])
  .transform((v) => (typeof v === "string" ? v.split(/\r?\n/) : v))
  .transform((arr) => arr.map((s) => s.trim()).filter(Boolean).slice(0, 40));

const boolFromForm = z
  .union([z.boolean(), z.string(), z.null(), z.undefined()])
  .transform((v) => v === true || v === "true" || v === "on");

export const adminLoginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
  password: z.string().min(1, "Enter your password."),
});

export const apartmentSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Apartment name is required.").max(100),
  slug: z
    .string()
    .trim()
    .max(80)
    .transform((v) => slugify(v)),
  tagline: z.string().trim().max(140),
  summary: z.string().trim().min(10, "Add a short summary.").max(320),
  description: z.string().trim().min(20, "Add a fuller description.").max(5000),
  maxGuests: z.coerce.number().int().min(1).max(20),
  bedrooms: z.coerce.number().int().min(0).max(15),
  beds: z.string().trim().min(1, "Describe the bed configuration.").max(120),
  bathrooms: z.coerce.number().int().min(1).max(15),
  floorAreaSqm: z
    .union([z.literal(""), z.null(), z.undefined(), z.coerce.number().positive().max(2000)])
    .transform((v) => (v === "" || v === null || v === undefined ? null : Number(v))),
  nightlyRate: z
    .union([z.literal(""), z.null(), z.undefined(), z.coerce.number().nonnegative().max(1_000_000)])
    .transform((v) => (v === "" || v === null || v === undefined ? null : Number(v))),
  currency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Use a 3-letter currency code, e.g. ZMW or USD."),
  amenities: z.array(z.string()).default([]),
  features: stringList,
  idealFor: stringList,
  isFeatured: boolFromForm,
  isPublished: boolFromForm,
  isPlaceholder: boolFromForm,
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
}).superRefine((data, ctx) => {
  if (!data.slug) {
    ctx.addIssue({ code: "custom", path: ["slug"], message: "Slug cannot be empty." });
  }
});

export const enquiryStatusUpdateSchema = z.object({
  enquiryId: z.string().min(1),
  status: z.enum(["new", "in_progress", "awaiting_guest", "confirmed", "declined", "archived"]),
  internalNotes: z.string().trim().max(4000).nullable().optional(),
});

export const availabilityBlockSchema = z
  .object({
    apartmentId: z.string().min(1, "Select an apartment."),
    startDate: z.string().refine(isValidISODate, "Enter a valid start date."),
    endDate: z.string().refine(isValidISODate, "Enter a valid end date."),
    reason: z.string().trim().min(2, "Add a short reason (e.g. Direct booking or Maintenance).").max(160),
  })
  .refine((d) => d.endDate > d.startDate, {
    message: "Available-again date must be after the first unavailable night.",
    path: ["endDate"],
  });

const optionalContactString = (max: number) => z.string().trim().max(max);

export const siteSettingsSchema = z.object({
  phone: optionalContactString(30),
  whatsapp: optionalContactString(30),
  email: z.union([z.literal(""), z.string().trim().toLowerCase().pipe(z.email("Enter a valid email or leave blank."))]),
  addressLine: optionalContactString(200),
  cityRegion: optionalContactString(120),
  country: optionalContactString(120),
  googleMapsEmbedUrl: z
    .string()
    .trim()
    .max(2000)
    .refine((v) => !v || sanitizeGoogleMapsEmbedUrl(v) !== "", "Enter a valid https Google Maps embed URL (or leave blank)."),
  googleMapsDirectionsUrl: z
    .string()
    .trim()
    .max(2000)
    .refine((v) => !v || sanitizeExternalMapUrl(v) !== "", "Enter a valid https Google Maps link (or leave blank)."),
  checkInTime: optionalContactString(60),
  checkOutTime: optionalContactString(60),
  heroTitle: z.string().trim().min(5).max(140),
  heroSubtitle: z.string().trim().min(10).max(360),
  aboutIntro: z.string().trim().min(10).max(1200),
  responseTimeNote: optionalContactString(120),
  previewMode: boolFromForm,
});

export const imageMetadataSchema = z.object({
  alt: z.string().trim().min(3, "Describe the photo for screen readers and SEO.").max(200),
  category: z.enum(["living", "bedrooms", "kitchen", "bathrooms", "workspace", "exterior"]),
  apartmentId: z.string().nullable().optional(),
  isCover: boolFromForm,
  isPlaceholder: boolFromForm,
});
