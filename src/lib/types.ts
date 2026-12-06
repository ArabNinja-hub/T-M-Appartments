export type EnquiryStatus =
  | "new"
  | "in_progress"
  | "awaiting_guest"
  | "confirmed"
  | "declined"
  | "archived";

export type PreferredContactMethod = "whatsapp" | "phone" | "email";

export type GalleryCategory =
  | "living"
  | "bedrooms"
  | "kitchen"
  | "bathrooms"
  | "workspace"
  | "exterior";

export const GALLERY_CATEGORY_LABELS: Record<GalleryCategory, string> = {
  living: "Living & Dining",
  bedrooms: "Bedrooms",
  kitchen: "Kitchens",
  bathrooms: "Bathrooms",
  workspace: "Workspaces",
  exterior: "Exterior & Grounds",
};

export const ENQUIRY_STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: "New",
  in_progress: "Checking availability",
  awaiting_guest: "Awaiting guest reply",
  confirmed: "Confirmed by host",
  declined: "Unavailable / Declined",
  archived: "Archived",
};

export interface PropertyImage {
  id: string;
  apartmentId: string | null;
  url: string;
  alt: string;
  category: GalleryCategory;
  isCover: boolean;
  sortOrder: number;
  isPlaceholder: boolean;
}

export interface Apartment {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  description: string;
  maxGuests: number;
  bedrooms: number;
  beds: string;
  bathrooms: number;
  floorAreaSqm: number | null;
  /** Null means pricing is not publicly confirmed -> "Price on enquiry". */
  nightlyRate: number | null;
  currency: string;
  amenities: string[];
  features: string[];
  idealFor: string[];
  isFeatured: boolean;
  isPublished: boolean;
  /** True while listing copy/specs await owner confirmation. */
  isPlaceholder: boolean;
  sortOrder: number;
  images: PropertyImage[];
  createdAt: string;
  updatedAt: string;
}

export interface BookingEnquiry {
  id: string;
  reference: string;
  apartmentId: string | null;
  apartmentName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  fullName: string;
  email: string;
  phone: string;
  preferredContact: PreferredContactMethod;
  message: string | null;
  status: EnquiryStatus;
  internalNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Public-safe subset returned to the confirmation screen (no internal notes/status internals). */
export interface PublicEnquiryReceipt {
  reference: string;
  apartmentName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  fullName: string;
  preferredContact: PreferredContactMethod;
  createdAt: string;
}

export interface AvailabilityBlock {
  id: string;
  apartmentId: string;
  /** Inclusive first unavailable night (YYYY-MM-DD). */
  startDate: string;
  /** Exclusive end date — the day the apartment becomes available again (YYYY-MM-DD). */
  endDate: string;
  reason: string;
  createdAt: string;
}

export interface SiteSettings {
  businessName: string;
  phone: string;
  whatsapp: string;
  email: string;
  addressLine: string;
  cityRegion: string;
  country: string;
  googleMapsEmbedUrl: string;
  googleMapsDirectionsUrl: string;
  checkInTime: string;
  checkOutTime: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutIntro: string;
  responseTimeNote: string;
  /** Shows a discreet pre-launch placeholder notice until the owner confirms real details. */
  previewMode: boolean;
  updatedAt: string;
}

export interface EnquiryFilters {
  status?: EnquiryStatus | "all";
  search?: string;
}

export interface DashboardStats {
  totalEnquiries: number;
  newEnquiries: number;
  inProgressEnquiries: number;
  confirmedEnquiries: number;
  publishedApartments: number;
  upcomingArrivals: number;
}
