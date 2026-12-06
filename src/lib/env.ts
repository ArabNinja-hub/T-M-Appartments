import { BUSINESS_NAME } from "@/config/site";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";
  try {
    const parsed = new URL(raw);
    // Preserve a project subpath (e.g. https://user.github.io/repo) without trailing slashes.
    const pathname = parsed.pathname.replace(/\/+$/, "");
    return `${parsed.origin}${pathname}`;
  } catch {
    return "http://localhost:3000";
  }
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(),
  );
}

export function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.EMAIL_FROM?.trim());
}

export function getBackendMode(): "supabase" | "local" {
  return isSupabaseConfigured() ? "supabase" : "local";
}

export const SITE_METADATA = {
  titleTemplate: `%s | ${BUSINESS_NAME}`,
  defaultTitle: `${BUSINESS_NAME} | Considered Apartment Accommodation`,
  description:
    "Enquire about spacious, self-contained apartments at T & M Apartments for business travel, family visits and extended stays. Direct availability checks and personal assistance.",
};
