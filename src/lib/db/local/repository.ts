import { randomUUID } from "node:crypto";
import type { SQLInputValue } from "node:sqlite";
import { getDefaultSiteSettings } from "@/config/site";
import type {
  ApartmentInput,
  CreateEnquiryRecord,
  DataRepository,
  NewImageInput,
  SiteSettingsInput,
  UpdateImageInput,
} from "../types";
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
import { getLocalDb } from "./connection";

type Row = Record<string, unknown>;

function parseStringArray(raw: unknown): string[] {
  if (typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function mapSettings(row: Row | undefined): SiteSettings {
  if (!row) return getDefaultSiteSettings();
  return {
    businessName: String(row.business_name),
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

function mapApartment(row: Row, images: PropertyImage[]): Apartment {
  const sorted = [...images].sort((a, b) => {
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
    floorAreaSqm: row.floor_area_sqm === null || row.floor_area_sqm === undefined ? null : Number(row.floor_area_sqm),
    nightlyRate: row.nightly_rate === null || row.nightly_rate === undefined ? null : Number(row.nightly_rate),
    currency: String(row.currency ?? "ZMW"),
    amenities: parseStringArray(row.amenities),
    features: parseStringArray(row.features),
    idealFor: parseStringArray(row.ideal_for),
    isFeatured: Boolean(row.is_featured),
    isPublished: Boolean(row.is_published),
    isPlaceholder: Boolean(row.is_placeholder),
    sortOrder: Number(row.sort_order ?? 0),
    images: sorted,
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

function mapAvailability(row: Row): AvailabilityBlock {
  return {
    id: String(row.id),
    apartmentId: String(row.apartment_id),
    startDate: String(row.start_date),
    endDate: String(row.end_date),
    reason: String(row.reason),
    createdAt: String(row.created_at),
  };
}

export class LocalRepository implements DataRepository {
  readonly mode = "local" as const;

  private get db() {
    return getLocalDb();
  }

  private imagesForApartment(apartmentId: string): PropertyImage[] {
    const rows = this.db
      .prepare("SELECT * FROM property_images WHERE apartment_id = ? ORDER BY is_cover DESC, sort_order ASC, created_at ASC")
      .all(apartmentId) as unknown as Row[];
    return rows.map(mapImage);
  }

  async getSettings(): Promise<SiteSettings> {
    const row = this.db.prepare("SELECT * FROM site_settings WHERE id = 'default'").get() as unknown as Row | undefined;
    return mapSettings(row);
  }

  async updateSettings(input: SiteSettingsInput): Promise<SiteSettings> {
    const now = new Date().toISOString();
    this.db
      .prepare(
        `UPDATE site_settings SET
          phone = ?, whatsapp = ?, email = ?, address_line = ?, city_region = ?, country = ?,
          google_maps_embed_url = ?, google_maps_directions_url = ?, check_in_time = ?, check_out_time = ?,
          hero_title = ?, hero_subtitle = ?, about_intro = ?, response_time_note = ?, preview_mode = ?, updated_at = ?
        WHERE id = 'default'`,
      )
      .run(
        input.phone,
        input.whatsapp,
        input.email,
        input.addressLine,
        input.cityRegion,
        input.country,
        input.googleMapsEmbedUrl,
        input.googleMapsDirectionsUrl,
        input.checkInTime,
        input.checkOutTime,
        input.heroTitle,
        input.heroSubtitle,
        input.aboutIntro,
        input.responseTimeNote,
        input.previewMode ? 1 : 0,
        now,
      );
    return this.getSettings();
  }

  async listApartments(options?: { includeUnpublished?: boolean }): Promise<Apartment[]> {
    const sql = options?.includeUnpublished
      ? "SELECT * FROM apartments ORDER BY sort_order ASC, created_at ASC"
      : "SELECT * FROM apartments WHERE is_published = 1 ORDER BY sort_order ASC, created_at ASC";
    const rows = this.db.prepare(sql).all() as unknown as Row[];
    return rows.map((row) => mapApartment(row, this.imagesForApartment(String(row.id))));
  }

  async getApartmentBySlug(slug: string): Promise<Apartment | null> {
    const row = this.db
      .prepare("SELECT * FROM apartments WHERE slug = ? AND is_published = 1")
      .get(slug) as unknown as Row | undefined;
    return row ? mapApartment(row, this.imagesForApartment(String(row.id))) : null;
  }

  async getApartmentById(id: string): Promise<Apartment | null> {
    const row = this.db.prepare("SELECT * FROM apartments WHERE id = ?").get(id) as unknown as Row | undefined;
    return row ? mapApartment(row, this.imagesForApartment(id)) : null;
  }

  async isSlugTaken(slug: string, excludeId?: string): Promise<boolean> {
    const row = excludeId
      ? this.db.prepare("SELECT 1 AS found FROM apartments WHERE slug = ? AND id != ?").get(slug, excludeId)
      : this.db.prepare("SELECT 1 AS found FROM apartments WHERE slug = ?").get(slug);
    return Boolean(row);
  }

  async createApartment(input: ApartmentInput): Promise<Apartment> {
    const id = randomUUID();
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO apartments (
          id, slug, name, tagline, summary, description, max_guests, bedrooms, beds,
          bathrooms, floor_area_sqm, nightly_rate, currency, amenities, features, ideal_for,
          is_featured, is_published, is_placeholder, sort_order, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(...this.apartmentParams(id, input), now, now);
    const created = await this.getApartmentById(id);
    if (!created) throw new Error("Failed to create apartment.");
    return created;
  }

  async updateApartment(id: string, input: ApartmentInput): Promise<Apartment> {
    const existing = await this.getApartmentById(id);
    if (!existing) throw new Error("Apartment not found.");
    const now = new Date().toISOString();
    this.db
      .prepare(
        `UPDATE apartments SET
          slug = ?, name = ?, tagline = ?, summary = ?, description = ?, max_guests = ?, bedrooms = ?,
          beds = ?, bathrooms = ?, floor_area_sqm = ?, nightly_rate = ?, currency = ?, amenities = ?,
          features = ?, ideal_for = ?, is_featured = ?, is_published = ?, is_placeholder = ?, sort_order = ?, updated_at = ?
        WHERE id = ?`,
      )
      .run(...this.apartmentParams(id, input).slice(1), now, id);
    const updated = await this.getApartmentById(id);
    if (!updated) throw new Error("Apartment not found after update.");
    return updated;
  }

  private apartmentParams(id: string, input: ApartmentInput): SQLInputValue[] {
    return [
      id,
      input.slug,
      input.name,
      input.tagline,
      input.summary,
      input.description,
      input.maxGuests,
      input.bedrooms,
      input.beds,
      input.bathrooms,
      input.floorAreaSqm,
      input.nightlyRate,
      input.currency,
      JSON.stringify(input.amenities),
      JSON.stringify(input.features),
      JSON.stringify(input.idealFor),
      input.isFeatured ? 1 : 0,
      input.isPublished ? 1 : 0,
      input.isPlaceholder ? 1 : 0,
      input.sortOrder,
    ];
  }

  async deleteApartment(id: string): Promise<void> {
    this.db.prepare("DELETE FROM apartments WHERE id = ?").run(id);
  }

  async listGalleryImages(): Promise<PropertyImage[]> {
    const rows = this.db
      .prepare("SELECT * FROM property_images ORDER BY sort_order ASC, created_at ASC")
      .all() as unknown as Row[];
    return rows.map(mapImage);
  }

  async getImageById(id: string): Promise<PropertyImage | null> {
    const row = this.db.prepare("SELECT * FROM property_images WHERE id = ?").get(id) as unknown as Row | undefined;
    return row ? mapImage(row) : null;
  }

  async addImage(input: NewImageInput): Promise<PropertyImage> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const maxRow = this.db
      .prepare("SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM property_images WHERE apartment_id IS ?")
      .get(input.apartmentId) as unknown as Row;
    const sortOrder = input.sortOrder ?? Number(maxRow.max_order) + 1;

    this.db.exec("BEGIN");
    try {
      if (input.isCover && input.apartmentId) {
        this.db
          .prepare("UPDATE property_images SET is_cover = 0 WHERE apartment_id = ?")
          .run(input.apartmentId);
      }
      const hasCover = input.apartmentId
        ? this.db.prepare("SELECT 1 AS c FROM property_images WHERE apartment_id = ? AND is_cover = 1").get(input.apartmentId)
        : true;
      const shouldCover = input.apartmentId ? (input.isCover || !hasCover ? 1 : 0) : 0;
      this.db
        .prepare(
          `INSERT INTO property_images (id, apartment_id, url, alt, category, is_cover, sort_order, is_placeholder, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(id, input.apartmentId, input.url, input.alt, input.category, shouldCover, sortOrder, input.isPlaceholder ? 1 : 0, now);
      this.db.exec("COMMIT");
    } catch (err) {
      this.db.exec("ROLLBACK");
      throw err;
    }
    const created = await this.getImageById(id);
    if (!created) throw new Error("Failed to save image.");
    return created;
  }

  async updateImage(id: string, patch: UpdateImageInput): Promise<PropertyImage | null> {
    const existing = await this.getImageById(id);
    if (!existing) return null;
    const next: PropertyImage = {
      ...existing,
      ...patch,
      apartmentId: patch.apartmentId === undefined ? existing.apartmentId : patch.apartmentId,
    };

    this.db.exec("BEGIN");
    try {
      if (next.isCover && next.apartmentId) {
        this.db.prepare("UPDATE property_images SET is_cover = 0 WHERE apartment_id = ?").run(next.apartmentId);
      }
      this.db
        .prepare(
          `UPDATE property_images SET apartment_id = ?, alt = ?, category = ?, is_cover = ?, sort_order = ?, is_placeholder = ?
           WHERE id = ?`,
        )
        .run(next.apartmentId, next.alt, next.category, next.isCover ? 1 : 0, next.sortOrder, next.isPlaceholder ? 1 : 0, id);
      this.db.exec("COMMIT");
    } catch (err) {
      this.db.exec("ROLLBACK");
      throw err;
    }
    return this.getImageById(id);
  }

  async deleteImage(id: string): Promise<PropertyImage | null> {
    const existing = await this.getImageById(id);
    if (!existing) return null;
    this.db.prepare("DELETE FROM property_images WHERE id = ?").run(id);
    return existing;
  }

  async createEnquiry(input: CreateEnquiryRecord): Promise<BookingEnquiry> {
    const id = randomUUID();
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO enquiries (
          id, reference, apartment_id, apartment_name, check_in, check_out, guests,
          full_name, email, phone, preferred_contact, message, status, internal_notes, dedupe_hash, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', NULL, ?, ?, ?)`,
      )
      .run(
        id,
        input.reference,
        input.apartmentId,
        input.apartmentName,
        input.checkIn,
        input.checkOut,
        input.guests,
        input.fullName,
        input.email,
        input.phone,
        input.preferredContact,
        input.message,
        input.dedupeHash,
        now,
        now,
      );
    const created = await this.getEnquiryById(id);
    if (!created) throw new Error("Failed to save enquiry.");
    return created;
  }

  async findRecentDuplicate(dedupeHash: string, sinceIso: string): Promise<BookingEnquiry | null> {
    const row = this.db
      .prepare("SELECT * FROM enquiries WHERE dedupe_hash = ? AND created_at >= ? ORDER BY created_at DESC LIMIT 1")
      .get(dedupeHash, sinceIso) as unknown as Row | undefined;
    return row ? mapEnquiry(row) : null;
  }

  async getPublicReceiptByReference(reference: string): Promise<PublicEnquiryReceipt | null> {
    const row = this.db
      .prepare("SELECT * FROM enquiries WHERE reference = ?")
      .get(reference) as unknown as Row | undefined;
    if (!row) return null;
    const e = mapEnquiry(row);
    return {
      reference: e.reference,
      apartmentName: e.apartmentName,
      checkIn: e.checkIn,
      checkOut: e.checkOut,
      guests: e.guests,
      fullName: e.fullName,
      preferredContact: e.preferredContact,
      createdAt: e.createdAt,
    };
  }

  async listEnquiries(filters?: EnquiryFilters): Promise<BookingEnquiry[]> {
    const clauses: string[] = [];
    const params: SQLInputValue[] = [];
    if (filters?.status && filters.status !== "all") {
      clauses.push("status = ?");
      params.push(filters.status);
    }
    if (filters?.search?.trim()) {
      const term = `%${filters.search.trim().toLowerCase()}%`;
      clauses.push(
        "(LOWER(full_name) LIKE ? OR LOWER(email) LIKE ? OR LOWER(reference) LIKE ? OR LOWER(apartment_name) LIKE ? OR phone LIKE ?)",
      );
      params.push(term, term, term, term, term);
    }
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const rows = this.db
      .prepare(`SELECT * FROM enquiries ${where} ORDER BY created_at DESC LIMIT 500`)
      .all(...params) as unknown as Row[];
    return rows.map(mapEnquiry);
  }

  async getEnquiryById(id: string): Promise<BookingEnquiry | null> {
    const row = this.db.prepare("SELECT * FROM enquiries WHERE id = ?").get(id) as unknown as Row | undefined;
    return row ? mapEnquiry(row) : null;
  }

  async updateEnquiry(
    id: string,
    status: EnquiryStatus,
    internalNotes: string | null,
  ): Promise<BookingEnquiry | null> {
    const now = new Date().toISOString();
    this.db
      .prepare("UPDATE enquiries SET status = ?, internal_notes = ?, updated_at = ? WHERE id = ?")
      .run(status, internalNotes, now, id);
    return this.getEnquiryById(id);
  }

  async listAvailabilityBlocks(apartmentId?: string): Promise<AvailabilityBlock[]> {
    const rows = (
      apartmentId
        ? this.db
            .prepare("SELECT * FROM availability_blocks WHERE apartment_id = ? ORDER BY start_date ASC")
            .all(apartmentId)
        : this.db.prepare("SELECT * FROM availability_blocks ORDER BY start_date ASC").all()
    ) as unknown as Row[];
    return rows.map(mapAvailability);
  }

  async addAvailabilityBlock(
    input: Omit<AvailabilityBlock, "id" | "createdAt">,
  ): Promise<AvailabilityBlock> {
    const id = randomUUID();
    const now = new Date().toISOString();
    this.db
      .prepare(
        "INSERT INTO availability_blocks (id, apartment_id, start_date, end_date, reason, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      )
      .run(id, input.apartmentId, input.startDate, input.endDate, input.reason, now);
    return { ...input, id, createdAt: now };
  }

  async deleteAvailabilityBlock(id: string): Promise<void> {
    this.db.prepare("DELETE FROM availability_blocks WHERE id = ?").run(id);
  }

  async hasAvailabilityConflict(
    apartmentId: string,
    checkIn: string,
    checkOut: string,
  ): Promise<boolean> {
    const row = this.db
      .prepare(
        "SELECT 1 AS conflict FROM availability_blocks WHERE apartment_id = ? AND start_date < ? AND end_date > ? LIMIT 1",
      )
      .get(apartmentId, checkOut, checkIn);
    return Boolean(row);
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const today = toISODate();
    const count = (sql: string, ...params: SQLInputValue[]) => {
      const row = this.db.prepare(sql).get(...params) as unknown as { n: number };
      return Number(row.n);
    };
    return {
      totalEnquiries: count("SELECT COUNT(*) AS n FROM enquiries WHERE status != 'archived'"),
      newEnquiries: count("SELECT COUNT(*) AS n FROM enquiries WHERE status = 'new'"),
      inProgressEnquiries: count(
        "SELECT COUNT(*) AS n FROM enquiries WHERE status IN ('in_progress','awaiting_guest')",
      ),
      confirmedEnquiries: count("SELECT COUNT(*) AS n FROM enquiries WHERE status = 'confirmed'"),
      publishedApartments: count("SELECT COUNT(*) AS n FROM apartments WHERE is_published = 1"),
      upcomingArrivals: count(
        "SELECT COUNT(*) AS n FROM enquiries WHERE status = 'confirmed' AND check_in >= ?",
        today,
      ),
    };
  }
}
