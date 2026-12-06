import type { SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { getDefaultSiteSettings } from "@/config/site";
import type {
  Apartment,
  AvailabilityBlock,
  BookingEnquiry,
  DashboardStats,
  EnquiryFilters,
  EnquiryStatus,
  GalleryCategory,
  PreferredContactMethod,
  PropertyImage,
  PublicEnquiryReceipt,
  SiteSettings,
} from "@/lib/types";
import { toISODate } from "@/lib/utils";
import type {
  ApartmentInput,
  CreateEnquiryRecord,
  DataRepository,
  NewImageInput,
  SiteSettingsInput,
  UpdateImageInput,
} from "../types";
import { getSupabaseAdmin } from "./admin";

type Row = Record<string, unknown>;

function toArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function mapImage(row: Row): PropertyImage {
  return {
    id: String(row.id),
    apartmentId: row.apartment_id ? String(row.apartment_id) : null,
    url: String(row.url),
    alt: String(row.alt),
    category: String(row.category) as GalleryCategory,
    isCover: Boolean(row.is_cover),
    sortOrder: Number(row.sort_order ?? 0),
    isPlaceholder: Boolean(row.is_placeholder),
  };
}

function mapApartment(row: Row): Apartment {
  const rawImages = (row.property_images ?? []) as Row[];
  const images = rawImages.map(mapImage).sort((a, b) => {
    if (a.isCover !== b.isCover) return a.isCover ? -1 : 1;
    return a.sortOrder - b.sortOrder;
  });
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    tagline: String(row.tagline ?? ""),
    summary: String(row.summary ?? ""),
    description: String(row.description ?? ""),
    maxGuests: Number(row.max_guests),
    bedrooms: Number(row.bedrooms),
    beds: String(row.beds ?? ""),
    bathrooms: Number(row.bathrooms),
    floorAreaSqm: row.floor_area_sqm == null ? null : Number(row.floor_area_sqm),
    nightlyRate: row.nightly_rate == null ? null : Number(row.nightly_rate),
    currency: String(row.currency ?? "ZMW"),
    amenities: toArray(row.amenities),
    features: toArray(row.features),
    idealFor: toArray(row.ideal_for),
    isFeatured: Boolean(row.is_featured),
    isPublished: Boolean(row.is_published),
    isPlaceholder: Boolean(row.is_placeholder),
    sortOrder: Number(row.sort_order ?? 0),
    images,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapEnquiry(row: Row): BookingEnquiry {
  return {
    id: String(row.id),
    reference: String(row.reference),
    apartmentId: row.apartment_id ? String(row.apartment_id) : null,
    apartmentName: String(row.apartment_name),
    checkIn: String(row.check_in),
    checkOut: String(row.check_out),
    guests: Number(row.guests),
    fullName: String(row.full_name),
    email: String(row.email),
    phone: String(row.phone),
    preferredContact: String(row.preferred_contact) as PreferredContactMethod,
    message: row.message ? String(row.message) : null,
    status: String(row.status) as EnquiryStatus,
    internalNotes: row.internal_notes ? String(row.internal_notes) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapSettings(row: Row): SiteSettings {
  return {
    businessName: String(row.business_name ?? "T & M Apartments"),
    phone: String(row.phone ?? ""),
    whatsapp: String(row.whatsapp ?? ""),
    email: String(row.email ?? ""),
    addressLine: String(row.address_line ?? ""),
    cityRegion: String(row.city_region ?? ""),
    country: String(row.country ?? ""),
    googleMapsEmbedUrl: String(row.google_maps_embed_url ?? ""),
    googleMapsDirectionsUrl: String(row.google_maps_directions_url ?? ""),
    checkInTime: String(row.check_in_time ?? ""),
    checkOutTime: String(row.check_out_time ?? ""),
    heroTitle: String(row.hero_title ?? ""),
    heroSubtitle: String(row.hero_subtitle ?? ""),
    aboutIntro: String(row.about_intro ?? ""),
    responseTimeNote: String(row.response_time_note ?? ""),
    previewMode: Boolean(row.preview_mode),
    updatedAt: String(row.updated_at),
  };
}

function apartmentDbPayload(input: ApartmentInput) {
  return {
    slug: input.slug,
    name: input.name,
    tagline: input.tagline,
    summary: input.summary,
    description: input.description,
    max_guests: input.maxGuests,
    bedrooms: input.bedrooms,
    beds: input.beds,
    bathrooms: input.bathrooms,
    floor_area_sqm: input.floorAreaSqm,
    nightly_rate: input.nightlyRate,
    currency: input.currency,
    amenities: input.amenities,
    features: input.features,
    ideal_for: input.idealFor,
    is_featured: input.isFeatured,
    is_published: input.isPublished,
    is_placeholder: input.isPlaceholder,
    sort_order: input.sortOrder,
    updated_at: new Date().toISOString(),
  };
}

export class SupabaseRepository implements DataRepository {
  readonly mode = "supabase" as const;
  private readonly db: SupabaseClient;

  constructor(client?: SupabaseClient) {
    this.db = client ?? getSupabaseAdmin();
  }

  private unwrap<T>(result: { data: T | null; error: { message: string } | null }): NonNullable<T> {
    if (result.error) throw new Error(`Supabase error: ${result.error.message}`);
    if (result.data === null || result.data === undefined) {
      throw new Error("Supabase returned no data for this operation.");
    }
    return result.data as NonNullable<T>;
  }

  async getSettings(): Promise<SiteSettings> {
    const { data, error } = await this.db.from("site_settings").select("*").eq("id", "default").maybeSingle();
    if (error || !data) return getDefaultSiteSettings();
    return mapSettings(data);
  }

  async updateSettings(input: SiteSettingsInput): Promise<SiteSettings> {
    const row = this.unwrap(
      await this.db
        .from("site_settings")
        .upsert(
          {
            id: "default",
            phone: input.phone,
            whatsapp: input.whatsapp,
            email: input.email,
            address_line: input.addressLine,
            city_region: input.cityRegion,
            country: input.country,
            google_maps_embed_url: input.googleMapsEmbedUrl,
            google_maps_directions_url: input.googleMapsDirectionsUrl,
            check_in_time: input.checkInTime,
            check_out_time: input.checkOutTime,
            hero_title: input.heroTitle,
            hero_subtitle: input.heroSubtitle,
            about_intro: input.aboutIntro,
            response_time_note: input.responseTimeNote,
            preview_mode: input.previewMode,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" },
        )
        .select("*")
        .single(),
    );
    return mapSettings(row);
  }

  async listApartments(options?: { includeUnpublished?: boolean }): Promise<Apartment[]> {
    let query = this.db
      .from("apartments")
      .select("*, property_images(*)")
      .order("sort_order", { ascending: true });
    if (!options?.includeUnpublished) query = query.eq("is_published", true);
    const rows = this.unwrap(await query) as Row[];
    return rows.map(mapApartment);
  }

  async getApartmentBySlug(slug: string): Promise<Apartment | null> {
    const { data, error } = await this.db
      .from("apartments")
      .select("*, property_images(*)")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();
    if (error || !data) return null;
    return mapApartment(data);
  }

  async getApartmentById(id: string): Promise<Apartment | null> {
    const { data, error } = await this.db
      .from("apartments")
      .select("*, property_images(*)")
      .eq("id", id)
      .maybeSingle();
    if (error || !data) return null;
    return mapApartment(data);
  }

  async isSlugTaken(slug: string, excludeId?: string): Promise<boolean> {
    let query = this.db.from("apartments").select("id").eq("slug", slug);
    if (excludeId) query = query.neq("id", excludeId);
    const { data } = await query.maybeSingle();
    return Boolean(data);
  }

  async createApartment(input: ApartmentInput): Promise<Apartment> {
    const row = this.unwrap(
      await this.db
        .from("apartments")
        .insert({ id: randomUUID(), ...apartmentDbPayload(input) })
        .select("*, property_images(*)")
        .single(),
    );
    return mapApartment(row);
  }

  async updateApartment(id: string, input: ApartmentInput): Promise<Apartment> {
    const row = this.unwrap(
      await this.db
        .from("apartments")
        .update(apartmentDbPayload(input))
        .eq("id", id)
        .select("*, property_images(*)")
        .single(),
    );
    return mapApartment(row);
  }

  async deleteApartment(id: string): Promise<void> {
    this.unwrap(await this.db.from("apartments").delete().eq("id", id).select("id"));
  }

  async listGalleryImages(): Promise<PropertyImage[]> {
    const rows = this.unwrap(
      await this.db.from("property_images").select("*").order("sort_order", { ascending: true }),
    ) as Row[];
    return rows.map(mapImage);
  }

  async getImageById(id: string): Promise<PropertyImage | null> {
    const { data } = await this.db.from("property_images").select("*").eq("id", id).maybeSingle();
    return data ? mapImage(data) : null;
  }

  async addImage(input: NewImageInput): Promise<PropertyImage> {
    if (input.isCover && input.apartmentId) {
      await this.db.from("property_images").update({ is_cover: false }).eq("apartment_id", input.apartmentId);
    }
    let isCover = input.apartmentId ? input.isCover : false;
    if (input.apartmentId && !isCover) {
      const { count } = await this.db
        .from("property_images")
        .select("id", { count: "exact", head: true })
        .eq("apartment_id", input.apartmentId)
        .eq("is_cover", true);
      if (!count) isCover = true;
    }
    const row = this.unwrap(
      await this.db
        .from("property_images")
        .insert({
          id: randomUUID(),
          apartment_id: input.apartmentId,
          url: input.url,
          alt: input.alt,
          category: input.category,
          is_cover: isCover,
          sort_order: input.sortOrder ?? 0,
          is_placeholder: input.isPlaceholder,
        })
        .select("*")
        .single(),
    );
    return mapImage(row);
  }

  async updateImage(id: string, patch: UpdateImageInput): Promise<PropertyImage | null> {
    const existing = await this.getImageById(id);
    if (!existing) return null;
    const nextApartmentId = patch.apartmentId === undefined ? existing.apartmentId : patch.apartmentId;
    if (patch.isCover && nextApartmentId) {
      await this.db.from("property_images").update({ is_cover: false }).eq("apartment_id", nextApartmentId);
    }
    const payload: Row = {};
    if (patch.alt !== undefined) payload.alt = patch.alt;
    if (patch.category !== undefined) payload.category = patch.category;
    if (patch.apartmentId !== undefined) payload.apartment_id = patch.apartmentId;
    if (patch.isCover !== undefined) payload.is_cover = nextApartmentId ? patch.isCover : false;
    if (patch.sortOrder !== undefined) payload.sort_order = patch.sortOrder;
    if (patch.isPlaceholder !== undefined) payload.is_placeholder = patch.isPlaceholder;
    const row = this.unwrap(
      await this.db.from("property_images").update(payload).eq("id", id).select("*").single(),
    );
    return mapImage(row);
  }

  async deleteImage(id: string): Promise<PropertyImage | null> {
    const existing = await this.getImageById(id);
    if (!existing) return null;
    await this.db.from("property_images").delete().eq("id", id);
    return existing;
  }

  async createEnquiry(input: CreateEnquiryRecord): Promise<BookingEnquiry> {
    const now = new Date().toISOString();
    const row = this.unwrap(
      await this.db
        .from("enquiries")
        .insert({
          id: randomUUID(),
          reference: input.reference,
          apartment_id: input.apartmentId,
          apartment_name: input.apartmentName,
          check_in: input.checkIn,
          check_out: input.checkOut,
          guests: input.guests,
          full_name: input.fullName,
          email: input.email,
          phone: input.phone,
          preferred_contact: input.preferredContact,
          message: input.message,
          status: "new",
          dedupe_hash: input.dedupeHash,
          created_at: now,
          updated_at: now,
        })
        .select("*")
        .single(),
    );
    return mapEnquiry(row);
  }

  async findRecentDuplicate(dedupeHash: string, sinceIso: string): Promise<BookingEnquiry | null> {
    const { data } = await this.db
      .from("enquiries")
      .select("*")
      .eq("dedupe_hash", dedupeHash)
      .gte("created_at", sinceIso)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    return data ? mapEnquiry(data) : null;
  }

  async getPublicReceiptByReference(reference: string): Promise<PublicEnquiryReceipt | null> {
    const { data } = await this.db
      .from("enquiries")
      .select("reference, apartment_name, check_in, check_out, guests, full_name, preferred_contact, created_at")
      .eq("reference", reference)
      .maybeSingle();
    if (!data) return null;
    return {
      reference: String(data.reference),
      apartmentName: String(data.apartment_name),
      checkIn: String(data.check_in),
      checkOut: String(data.check_out),
      guests: Number(data.guests),
      fullName: String(data.full_name),
      preferredContact: String(data.preferred_contact) as PreferredContactMethod,
      createdAt: String(data.created_at),
    };
  }

  async listEnquiries(filters?: EnquiryFilters): Promise<BookingEnquiry[]> {
    let query = this.db.from("enquiries").select("*").order("created_at", { ascending: false }).limit(500);
    if (filters?.status && filters.status !== "all") query = query.eq("status", filters.status);
    if (filters?.search?.trim()) {
      const term = `%${filters.search.trim()}%`;
      query = query.or(
        `full_name.ilike.${term},email.ilike.${term},reference.ilike.${term},apartment_name.ilike.${term}`,
      );
    }
    const rows = this.unwrap(await query) as Row[];
    return rows.map(mapEnquiry);
  }

  async getEnquiryById(id: string): Promise<BookingEnquiry | null> {
    const { data } = await this.db.from("enquiries").select("*").eq("id", id).maybeSingle();
    return data ? mapEnquiry(data) : null;
  }

  async updateEnquiry(
    id: string,
    status: EnquiryStatus,
    internalNotes: string | null,
  ): Promise<BookingEnquiry | null> {
    const { data } = await this.db
      .from("enquiries")
      .update({ status, internal_notes: internalNotes, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    return data ? mapEnquiry(data) : null;
  }

  async listAvailabilityBlocks(apartmentId?: string): Promise<AvailabilityBlock[]> {
    let query = this.db.from("availability_blocks").select("*").order("start_date", { ascending: true });
    if (apartmentId) query = query.eq("apartment_id", apartmentId);
    const rows = this.unwrap(await query) as Row[];
    return rows.map((r) => ({
      id: String(r.id),
      apartmentId: String(r.apartment_id),
      startDate: String(r.start_date),
      endDate: String(r.end_date),
      reason: String(r.reason),
      createdAt: String(r.created_at),
    }));
  }

  async addAvailabilityBlock(
    input: Omit<AvailabilityBlock, "id" | "createdAt">,
  ): Promise<AvailabilityBlock> {
    const row = this.unwrap(
      await this.db
        .from("availability_blocks")
        .insert({
          id: randomUUID(),
          apartment_id: input.apartmentId,
          start_date: input.startDate,
          end_date: input.endDate,
          reason: input.reason,
        })
        .select("*")
        .single(),
    ) as unknown as Row;
    return {
      id: String(row.id),
      apartmentId: String(row.apartment_id),
      startDate: String(row.start_date),
      endDate: String(row.end_date),
      reason: String(row.reason),
      createdAt: String(row.created_at),
    };
  }

  async deleteAvailabilityBlock(id: string): Promise<void> {
    await this.db.from("availability_blocks").delete().eq("id", id);
  }

  async hasAvailabilityConflict(
    apartmentId: string,
    checkIn: string,
    checkOut: string,
  ): Promise<boolean> {
    const { count } = await this.db
      .from("availability_blocks")
      .select("id", { count: "exact", head: true })
      .eq("apartment_id", apartmentId)
      .lt("start_date", checkOut)
      .gt("end_date", checkIn);
    return (count ?? 0) > 0;
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const headCount = async (build: () => PromiseLike<{ count: number | null }>) => {
      const { count } = await build();
      return count ?? 0;
    };
    const [totalEnquiries, newEnquiries, inProgressEnquiries, confirmedEnquiries, publishedApartments, upcomingArrivals] =
      await Promise.all([
        headCount(() => this.db.from("enquiries").select("id", { count: "exact", head: true }).neq("status", "archived")),
        headCount(() => this.db.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new")),
        headCount(() =>
          this.db.from("enquiries").select("id", { count: "exact", head: true }).in("status", ["in_progress", "awaiting_guest"]),
        ),
        headCount(() => this.db.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "confirmed")),
        headCount(() => this.db.from("apartments").select("id", { count: "exact", head: true }).eq("is_published", true)),
        headCount(() =>
          this.db
            .from("enquiries")
            .select("id", { count: "exact", head: true })
            .eq("status", "confirmed")
            .gte("check_in", toISODate()),
        ),
      ]);
    return { totalEnquiries, newEnquiries, inProgressEnquiries, confirmedEnquiries, publishedApartments, upcomingArrivals };
  }
}
