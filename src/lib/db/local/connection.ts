import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { getDefaultSiteSettings } from "@/config/site";
import { SEED_APARTMENTS, SEED_IMAGES } from "./seed";

const SCHEMA_SQL = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS site_settings (
  id TEXT PRIMARY KEY CHECK (id = 'default'),
  business_name TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  whatsapp TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  address_line TEXT NOT NULL DEFAULT '',
  city_region TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  google_maps_embed_url TEXT NOT NULL DEFAULT '',
  google_maps_directions_url TEXT NOT NULL DEFAULT '',
  check_in_time TEXT NOT NULL DEFAULT '',
  check_out_time TEXT NOT NULL DEFAULT '',
  hero_title TEXT NOT NULL,
  hero_subtitle TEXT NOT NULL,
  about_intro TEXT NOT NULL,
  response_time_note TEXT NOT NULL DEFAULT '',
  preview_mode INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS apartments (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL,
  description TEXT NOT NULL,
  max_guests INTEGER NOT NULL CHECK (max_guests >= 1),
  bedrooms INTEGER NOT NULL CHECK (bedrooms >= 0),
  beds TEXT NOT NULL,
  bathrooms INTEGER NOT NULL CHECK (bathrooms >= 1),
  floor_area_sqm REAL,
  nightly_rate REAL CHECK (nightly_rate IS NULL OR nightly_rate >= 0),
  currency TEXT NOT NULL DEFAULT 'ZMW',
  amenities TEXT NOT NULL DEFAULT '[]',
  features TEXT NOT NULL DEFAULT '[]',
  ideal_for TEXT NOT NULL DEFAULT '[]',
  is_featured INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1,
  is_placeholder INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS property_images (
  id TEXT PRIMARY KEY,
  apartment_id TEXT REFERENCES apartments(id) ON DELETE SET NULL,
  url TEXT NOT NULL,
  alt TEXT NOT NULL,
  category TEXT NOT NULL,
  is_cover INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_placeholder INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_property_images_apartment ON property_images(apartment_id, sort_order);

CREATE TABLE IF NOT EXISTS enquiries (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  apartment_id TEXT REFERENCES apartments(id) ON DELETE SET NULL,
  apartment_name TEXT NOT NULL,
  check_in TEXT NOT NULL,
  check_out TEXT NOT NULL,
  guests INTEGER NOT NULL CHECK (guests >= 1),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  preferred_contact TEXT NOT NULL CHECK (preferred_contact IN ('whatsapp','phone','email')),
  message TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','in_progress','awaiting_guest','confirmed','declined','archived')),
  internal_notes TEXT,
  dedupe_hash TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_enquiries_created ON enquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
CREATE INDEX IF NOT EXISTS idx_enquiries_dedupe ON enquiries(dedupe_hash, created_at);

CREATE TABLE IF NOT EXISTS availability_blocks (
  id TEXT PRIMARY KEY,
  apartment_id TEXT NOT NULL REFERENCES apartments(id) ON DELETE CASCADE,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL,
  CHECK (end_date > start_date)
);
CREATE INDEX IF NOT EXISTS idx_availability_apt_dates ON availability_blocks(apartment_id, start_date, end_date);
`;

declare global {
  var __tmSqliteConnections: Map<string, DatabaseSync> | undefined;
}

export function getDataDir(): string {
  return process.env.TM_DATA_DIR?.trim() || path.join(process.cwd(), "data");
}

export function getLocalDb(): DatabaseSync {
  const dataDir = getDataDir();
  const dbPath = process.env.TM_SQLITE_PATH || path.join(dataDir, "local.db");

  if (!globalThis.__tmSqliteConnections) {
    globalThis.__tmSqliteConnections = new Map();
  }
  const existing = globalThis.__tmSqliteConnections.get(dbPath);
  if (existing) return existing;

  if (dbPath !== ":memory:") {
    mkdirSync(path.dirname(dbPath), { recursive: true });
  } else {
    mkdirSync(dataDir, { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec(SCHEMA_SQL);
  seedIfEmpty(db);
  globalThis.__tmSqliteConnections.set(dbPath, db);
  return db;
}

function seedIfEmpty(db: DatabaseSync): void {
  const now = new Date().toISOString();
  const defaults = getDefaultSiteSettings();

  db.prepare(
    `INSERT OR IGNORE INTO site_settings (
      id, business_name, phone, whatsapp, email, address_line, city_region, country,
      google_maps_embed_url, google_maps_directions_url, check_in_time, check_out_time,
      hero_title, hero_subtitle, about_intro, response_time_note, preview_mode, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    "default",
    defaults.businessName,
    defaults.phone,
    defaults.whatsapp,
    defaults.email,
    defaults.addressLine,
    defaults.cityRegion,
    defaults.country,
    defaults.googleMapsEmbedUrl,
    defaults.googleMapsDirectionsUrl,
    defaults.checkInTime,
    defaults.checkOutTime,
    defaults.heroTitle,
    defaults.heroSubtitle,
    defaults.aboutIntro,
    defaults.responseTimeNote,
    defaults.previewMode ? 1 : 0,
    now,
  );

  const apartmentCount = db.prepare("SELECT COUNT(*) AS count FROM apartments").get() as {
    count: number;
  };
  if (Number(apartmentCount.count) === 0) {
    const insertApt = db.prepare(
      `INSERT INTO apartments (
        id, slug, name, tagline, summary, description, max_guests, bedrooms, beds,
        bathrooms, floor_area_sqm, nightly_rate, currency, amenities, features, ideal_for,
        is_featured, is_published, is_placeholder, sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const apt of SEED_APARTMENTS) {
      insertApt.run(
        apt.id,
        apt.slug,
        apt.name,
        apt.tagline,
        apt.summary,
        apt.description,
        apt.maxGuests,
        apt.bedrooms,
        apt.beds,
        apt.bathrooms,
        apt.floorAreaSqm,
        apt.nightlyRate,
        apt.currency,
        JSON.stringify(apt.amenities),
        JSON.stringify(apt.features),
        JSON.stringify(apt.idealFor),
        apt.isFeatured,
        apt.isPublished,
        apt.isPlaceholder,
        apt.sortOrder,
        now,
        now,
      );
    }

    const insertImg = db.prepare(
      `INSERT INTO property_images (
        id, apartment_id, url, alt, category, is_cover, sort_order, is_placeholder, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const img of SEED_IMAGES) {
      insertImg.run(
        img.id,
        img.apartmentId,
        img.url,
        img.alt,
        img.category,
        img.isCover,
        img.sortOrder,
        img.isPlaceholder,
        now,
      );
    }
  }
}
