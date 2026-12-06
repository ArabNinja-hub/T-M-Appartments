import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  createLocalSessionToken,
  getLocalAdminConfigStatus,
  verifyLocalCredentials,
  verifyLocalSessionToken,
} from "@/lib/auth/session";
import {
  checkRateLimit,
  RATE_LIMIT_BYPASS_HEADER,
  shouldBypassRateLimit,
} from "@/lib/rate-limit";
import { generateEnquiryReference, isValidEnquiryReference } from "@/lib/enquiries/reference";

const ORIGINAL_ENV = { ...process.env };

describe("local admin session security", () => {
  beforeEach(() => {
    process.env.ADMIN_EMAIL = "Owner@Example.com";
    process.env.ADMIN_PASSWORD = "super-strong-dev-password-123";
    process.env.AUTH_SECRET = "a-very-long-random-test-secret-key-of-48-chars-minimum!!";
  });

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
  });

  it("requires strong local configuration before enabling login", () => {
    expect(getLocalAdminConfigStatus().ready).toBe(true);
    process.env.ADMIN_PASSWORD = "short";
    expect(getLocalAdminConfigStatus().ready).toBe(false);
    expect(verifyLocalCredentials("owner@example.com", "short")).toBe(false);
  });

  it("verifies credentials case-insensitively for email and strictly for password", () => {
    expect(verifyLocalCredentials("OWNER@example.com", "super-strong-dev-password-123")).toBe(true);
    expect(verifyLocalCredentials("owner@example.com", "wrong-password-123")).toBe(false);
    expect(verifyLocalCredentials("other@example.com", "super-strong-dev-password-123")).toBe(false);
  });

  it("signs and verifies HttpOnly session tokens and rejects tampering or expiry", () => {
    const now = 1_800_000_000;
    const token = createLocalSessionToken("owner@example.com", now);
    expect(verifyLocalSessionToken(token, now + 60)?.sub).toBe("owner@example.com");
    expect(verifyLocalSessionToken(token, now + 60 * 60 * 9)).toBeNull();

    const [payload, sig] = token.split(".");
    const forgedPayload = Buffer.from(
      JSON.stringify({ sub: "attacker@example.com", role: "owner", exp: now + 99999 }),
    ).toString("base64url");
    expect(verifyLocalSessionToken(`${forgedPayload}.${sig}`, now)).toBeNull();
    expect(verifyLocalSessionToken(`${payload}.invalidsig`, now)).toBeNull();
    expect(verifyLocalSessionToken(undefined, now)).toBeNull();
  });
});

describe("rate limiter", () => {
  it("enforces limits within a window and recovers afterwards", async () => {
    const key = `test:${Math.random()}`;
    expect(checkRateLimit(key, 2, 30).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 30).allowed).toBe(true);
    const blocked = checkRateLimit(key, 2, 30);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    await new Promise((r) => setTimeout(r, 40));
    expect(checkRateLimit(key, 2, 30).allowed).toBe(true);
  });

  it("only bypasses limits when a >=16-char server token matches the request header", () => {
    const original = process.env.RATE_LIMIT_BYPASS_TOKEN;
    try {
      delete process.env.RATE_LIMIT_BYPASS_TOKEN;
      const headers = new Headers({ [RATE_LIMIT_BYPASS_HEADER]: "local-e2e-secret-token-123456" });
      expect(shouldBypassRateLimit(headers)).toBe(false);

      process.env.RATE_LIMIT_BYPASS_TOKEN = "short";
      expect(shouldBypassRateLimit(new Headers({ [RATE_LIMIT_BYPASS_HEADER]: "short" }))).toBe(false);

      process.env.RATE_LIMIT_BYPASS_TOKEN = "local-e2e-secret-token-123456";
      expect(shouldBypassRateLimit(new Headers())).toBe(false);
      expect(shouldBypassRateLimit(new Headers({ [RATE_LIMIT_BYPASS_HEADER]: "wrong-e2e-secret-token-00000" }))).toBe(false);
      expect(shouldBypassRateLimit(new Headers({ [RATE_LIMIT_BYPASS_HEADER]: "local-e2e-secret-token-12345" }))).toBe(false);
      expect(shouldBypassRateLimit(headers)).toBe(true);
    } finally {
      if (original === undefined) delete process.env.RATE_LIMIT_BYPASS_TOKEN;
      else process.env.RATE_LIMIT_BYPASS_TOKEN = original;
    }
  });
});

describe("enquiry references", () => {
  it("generates unambiguous, sortable daily references", () => {
    const ref = generateEnquiryReference(new Date(2026, 11, 5), () => 0);
    expect(ref).toBe("TM-20261205-AAAA");
    expect(isValidEnquiryReference(ref)).toBe(true);
    expect(isValidEnquiryReference("TM-20261205-0O1I")).toBe(false);
    expect(isValidEnquiryReference("RANDOM")).toBe(false);
  });
});
