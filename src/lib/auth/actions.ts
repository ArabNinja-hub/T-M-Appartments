"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getBackendMode } from "@/lib/env";
import { checkRateLimit, getClientIp, shouldBypassRateLimit } from "@/lib/rate-limit";
import { adminLoginSchema } from "@/lib/validation/admin";
import {
  ADMIN_SESSION_COOKIE,
  createLocalSessionToken,
  getLocalAdminConfigStatus,
  verifyLocalCredentials,
} from "./session";
import { getAdminIdentity } from "./server";

export interface LoginFormState {
  error: string | null;
  configNotice: string | null;
}

function safeNextPath(raw: FormDataEntryValue | null): string {
  const value = typeof raw === "string" ? raw : "";
  if (value.startsWith("/admin") && !value.startsWith("//") && !value.includes("\\")) {
    if (value === "/admin/login" || value.startsWith("/admin/login?")) return "/admin";
    return value;
  }
  return "/admin";
}

export async function loginAction(
  _prevState: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  const headerList = await headers();
  const ip = getClientIp(headerList);
  const rate = shouldBypassRateLimit(headerList)
    ? { allowed: true, retryAfterSeconds: 0 }
    : checkRateLimit(`admin-login:${ip}`, 8, 15 * 60 * 1000);
  if (!rate.allowed) {
    return {
      error: `Too many sign-in attempts. Please try again in ${Math.ceil(rate.retryAfterSeconds / 60)} minutes.`,
      configNotice: null,
    };
  }

  const parsed = adminLoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Enter your email and password.", configNotice: null };
  }

  const { email, password } = parsed.data;
  const nextPath = safeNextPath(formData.get("next"));

  if (getBackendMode() === "supabase") {
    const { createSupabaseServerClient } = await import("@/lib/db/supabase/client");
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return { error: "Invalid email or password, or this account does not have admin access.", configNotice: null };
    }
    const identity = await getAdminIdentity();
    if (!identity) {
      await supabase.auth.signOut();
      return {
        error: "This account is authenticated but has not been granted admin access. Add its user ID to admin_users.",
        configNotice: null,
      };
    }
    redirect(nextPath);
  }

  const config = getLocalAdminConfigStatus();
  if (!config.ready) {
    return {
      error: "Local admin access has not been configured yet.",
      configNotice: config.reason,
    };
  }

  if (!verifyLocalCredentials(email, password)) {
    return { error: "Invalid email or password.", configNotice: null };
  }

  const token = createLocalSessionToken(email);
  const cookieStore = await cookies();
  const isHttps =
    headerList.get("x-forwarded-proto") === "https" ||
    (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://");
  cookieStore.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  redirect(nextPath);
}

export async function logoutAction(): Promise<void> {
  if (getBackendMode() === "supabase") {
    const { createSupabaseServerClient, isSupabaseAuthConfigured } = await import("@/lib/db/supabase/client");
    if (isSupabaseAuthConfigured()) {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    }
  }
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_SESSION_COOKIE);
  redirect("/admin/login");
}
