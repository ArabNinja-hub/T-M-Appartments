/** Merge conditional class names without external runtime dependencies. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** Strict YYYY-MM-DD calendar date validation (rejects e.g. 2026-02-30). */
export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/** Today's date in YYYY-MM-DD. Pass a Date in tests for determinism. */
export function toISODate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDaysISODate(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return date.toISOString().slice(0, 10);
}

/** Number of nights between check-in and check-out (0 or negative if invalid order). */
export function calculateNights(checkIn: string, checkOut: string): number {
  if (!isValidISODate(checkIn) || !isValidISODate(checkOut)) return 0;
  const start = Date.parse(`${checkIn}T00:00:00Z`);
  const end = Date.parse(`${checkOut}T00:00:00Z`);
  return Math.round((end - start) / 86_400_000);
}

export function formatDisplayDate(iso: string): string {
  if (!isValidISODate(iso)) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Escape user-supplied text before inserting into HTML email templates. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function pluralize(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : (plural ?? `${singular}s`);
}

/** Only allow Google Maps HTTPS embed URLs to prevent iframe/javascript URL injection. */
export function sanitizeGoogleMapsEmbedUrl(raw: string): string {
  if (!raw.trim()) return "";
  try {
    const url = new URL(raw.trim());
    const host = url.hostname.toLowerCase();
    const isGoogleMaps =
      url.protocol === "https:" &&
      (host === "www.google.com" ||
        host === "google.com" ||
        host === "maps.google.com" ||
        host.endsWith(".google.com")) &&
      (url.pathname.startsWith("/maps/embed") || url.searchParams.has("pb") || url.pathname.includes("/maps"));
    return isGoogleMaps ? url.toString() : "";
  } catch {
    return "";
  }
}

/** Validate outbound map/direction links (Google Maps https only). */
export function sanitizeExternalMapUrl(raw: string): string {
  if (!raw.trim()) return "";
  try {
    const url = new URL(raw.trim());
    const host = url.hostname.toLowerCase();
    const allowed =
      url.protocol === "https:" &&
      (host === "maps.app.goo.gl" ||
        host === "goo.gl" ||
        host === "www.google.com" ||
        host === "maps.google.com");
    return allowed ? url.toString() : "";
  } catch {
    return "";
  }
}
