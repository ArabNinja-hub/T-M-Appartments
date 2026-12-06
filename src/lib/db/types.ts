import type { z } from "zod";
import type {
  Apartment,
  AvailabilityBlock,
  BookingEnquiry,
  DashboardStats,
  EnquiryFilters,
  EnquiryStatus,
  PropertyImage,
  PublicEnquiryReceipt,
  SiteSettings,
} from "@/lib/types";
import type { EnquirySubmissionData } from "@/lib/validation/enquiry";
import type { apartmentSchema, siteSettingsSchema } from "@/lib/validation/admin";

export type ApartmentInput = z.output<typeof apartmentSchema>;
export type SiteSettingsInput = z.output<typeof siteSettingsSchema>;

export interface CreateEnquiryRecord extends EnquirySubmissionData {
  reference: string;
  apartmentName: string;
  dedupeHash: string;
}

export interface NewImageInput {
  apartmentId: string | null;
  url: string;
  alt: string;
  category: PropertyImage["category"];
  isCover: boolean;
  sortOrder?: number;
  isPlaceholder: boolean;
}

export interface UpdateImageInput {
  alt?: string;
  category?: PropertyImage["category"];
  apartmentId?: string | null;
  isCover?: boolean;
  sortOrder?: number;
  isPlaceholder?: boolean;
}

export interface DataRepository {
  readonly mode: "local" | "supabase";

  getSettings(): Promise<SiteSettings>;
  updateSettings(input: SiteSettingsInput): Promise<SiteSettings>;

  listApartments(options?: { includeUnpublished?: boolean }): Promise<Apartment[]>;
  getApartmentBySlug(slug: string): Promise<Apartment | null>;
  getApartmentById(id: string): Promise<Apartment | null>;
  isSlugTaken(slug: string, excludeId?: string): Promise<boolean>;
  createApartment(input: ApartmentInput): Promise<Apartment>;
  updateApartment(id: string, input: ApartmentInput): Promise<Apartment>;
  deleteApartment(id: string): Promise<void>;

  listGalleryImages(): Promise<PropertyImage[]>;
  getImageById(id: string): Promise<PropertyImage | null>;
  addImage(input: NewImageInput): Promise<PropertyImage>;
  updateImage(id: string, patch: UpdateImageInput): Promise<PropertyImage | null>;
  deleteImage(id: string): Promise<PropertyImage | null>;

  createEnquiry(input: CreateEnquiryRecord): Promise<BookingEnquiry>;
  findRecentDuplicate(dedupeHash: string, sinceIso: string): Promise<BookingEnquiry | null>;
  getPublicReceiptByReference(reference: string): Promise<PublicEnquiryReceipt | null>;
  listEnquiries(filters?: EnquiryFilters): Promise<BookingEnquiry[]>;
  getEnquiryById(id: string): Promise<BookingEnquiry | null>;
  updateEnquiry(
    id: string,
    status: EnquiryStatus,
    internalNotes: string | null,
  ): Promise<BookingEnquiry | null>;

  listAvailabilityBlocks(apartmentId?: string): Promise<AvailabilityBlock[]>;
  addAvailabilityBlock(
    input: Omit<AvailabilityBlock, "id" | "createdAt">,
  ): Promise<AvailabilityBlock>;
  deleteAvailabilityBlock(id: string): Promise<void>;
  hasAvailabilityConflict(
    apartmentId: string,
    checkIn: string,
    checkOut: string,
  ): Promise<boolean>;

  getDashboardStats(): Promise<DashboardStats>;
}
