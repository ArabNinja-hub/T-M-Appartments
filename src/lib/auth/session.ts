import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";

export const ADMIN_SESSION_COOKIE = "tm_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

export interface LocalSessionPayload {
  sub: string;
  role: "owner";
  exp: number;
}

export interface LocalConfigStatus {
  ready: boolean;
  email: string;
  reason: string | null;
}

export function getLocalAdminConfigStatus(): LocalConfigStatus {
  const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  const secret = process.env.AUTH_SECRET ?? "";
  if (!email || !email.includes("@")) {
    return { ready: false, email, reason: "Set ADMIN_EMAIL in .env.local." };
  }
  if (password.length < 12) {
    return { ready: false, email, reason: "Set ADMIN_PASSWORD (at least 12 characters) in .env.local." };
  }
  if (secret.length < 32) {
    return { ready: false, email, reason: "Set AUTH_SECRET (at least 32 random characters) in .env.local." };
  }
  return { ready: true, email, reason: null };
}

function getSecret(): string {
  const secret = process.env.AUTH_SECRET ?? "";
  if (secret.length < 32) throw new Error("AUTH_SECRET is not configured.");
  return secret;
}

function sign(data: string): string {
  return createHmac("sha256", getSecret()).update(data).digest("base64url");
}

export function createLocalSessionToken(email: string, nowSeconds = Math.floor(Date.now() / 1000)): string {
  const payload: LocalSessionPayload = {
    sub: email.toLowerCase(),
    role: "owner",
    exp: nowSeconds + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${encoded}.${sign(encoded)}`;
}

export function verifyLocalSessionToken(
  token: string | undefined,
  nowSeconds = Math.floor(Date.now() / 1000),
): LocalSessionPayload | null {
  if (!token || !process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 32) return null;
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return null;
  const encoded = token.slice(0, dot);
  const providedSig = token.slice(dot + 1);
  const expectedSig = sign(encoded);
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as LocalSessionPayload;
    if (!payload.sub || payload.role !== "owner" || typeof payload.exp !== "number") return null;
    if (payload.exp <= nowSeconds) return null;
    const configuredEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
    if (configuredEmail && payload.sub !== configuredEmail) return null;
    return payload;
  } catch {
    return null;
  }
}

/** Constant-time credential verification for local fallback mode. */
export function verifyLocalCredentials(emailInput: string, passwordInput: string): boolean {
  const config = getLocalAdminConfigStatus();
  const normalizedEmail = emailInput.trim().toLowerCase();
  const salt = "tm-apartments-local-admin-v1";
  const expectedHash = scryptSync(config.ready ? process.env.ADMIN_PASSWORD! : "dummy-password-pad", salt, 32);
  const actualHash = scryptSync(passwordInput, salt, 32);
  const passwordMatch = timingSafeEqual(expectedHash, actualHash);
  const emailMatch = config.ready && normalizedEmail === config.email;
  return config.ready && emailMatch && passwordMatch;
}
