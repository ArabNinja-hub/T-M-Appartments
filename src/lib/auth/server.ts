import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getBackendMode } from "@/lib/env";
import { ADMIN_SESSION_COOKIE, verifyLocalSessionToken } from "./session";

export interface AdminIdentity {
  id: string;
  email: string;
  provider: "supabase" | "local";
}

export class UnauthorizedError extends Error {
  constructor(message = "You must be signed in as an administrator to perform this action.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

/**
 * Verifies Supabase user AND checks either the admin_users table or an explicit
 * ADMIN_EMAILS bootstrap allowlist. Never trusts client-supplied identity.
 */
async function getSupabaseAdminIdentity(): Promise<AdminIdentity | null> {
  const { createSupabaseServerClient, isSupabaseAuthConfigured } = await import("@/lib/db/supabase/client");
  if (!isSupabaseAuthConfigured()) return null;
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user?.email) return null;

    const { getSupabaseAdmin } = await import("@/lib/db/supabase/admin");
    const adminDb = getSupabaseAdmin();
    const { data: adminRow } = await adminDb
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    const allowlist = (process.env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    const isAllowed = Boolean(adminRow) || allowlist.includes(user.email.toLowerCase());
    if (!isAllowed) return null;

    return { id: user.id, email: user.email, provider: "supabase" };
  } catch {
    return null;
  }
}

export async function getAdminIdentity(): Promise<AdminIdentity | null> {
  if (getBackendMode() === "supabase") {
    return getSupabaseAdminIdentity();
  }
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const payload = verifyLocalSessionToken(token);
  if (!payload) return null;
  return { id: `local:${payload.sub}`, email: payload.sub, provider: "local" };
}

/** Redirect helper for admin layouts/pages. */
export async function requireAdminPage(nextPath = "/admin"): Promise<AdminIdentity> {
  const identity = await getAdminIdentity();
  if (!identity) {
    redirect(`/admin/login?next=${encodeURIComponent(nextPath)}`);
  }
  return identity;
}

/** Throws UnauthorizedError for server actions & API routes. */
export async function assertAdmin(): Promise<AdminIdentity> {
  const identity = await getAdminIdentity();
  if (!identity) throw new UnauthorizedError();
  return identity;
}
