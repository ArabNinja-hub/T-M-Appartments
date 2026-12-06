import { timingSafeEqual } from "node:crypto";

export const RATE_LIMIT_BYPASS_HEADER = "x-tm-rate-limit-bypass";

/**
 * Opt-in bypass for automated local E2E runs so repeated suite executions do not
 * trip the anti-spam limits. Disabled unless RATE_LIMIT_BYPASS_TOKEN (>= 16 chars)
 * is explicitly set on the server AND the request carries the matching secret.
 * Never configure this variable in production.
 */
export function shouldBypassRateLimit(headers: Headers): boolean {
  const expected = process.env.RATE_LIMIT_BYPASS_TOKEN;
  if (!expected || expected.length < 16) return false;
  const provided = headers.get(RATE_LIMIT_BYPASS_HEADER);
  if (!provided) return false;
  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(provided, "utf8");
  if (expectedBuf.length !== providedBuf.length) return false;
  return timingSafeEqual(expectedBuf, providedBuf);
}

interface Bucket {
  count: number;
  resetAt: number;
}

declare global {
  var __tmRateLimitBuckets: Map<string, Bucket> | undefined;
}

function getBuckets(): Map<string, Bucket> {
  if (!globalThis.__tmRateLimitBuckets) {
    globalThis.__tmRateLimitBuckets = new Map();
  }
  const buckets = globalThis.__tmRateLimitBuckets;
  if (buckets.size > 5000) {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key);
    }
  }
  return buckets;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Fixed-window rate limiter for single-instance deployments (local or single Node container).
 * For multi-instance serverless production, back this with Upstash Redis or Supabase RPC.
 */
export function checkRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const buckets = getBuckets();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfterSeconds: Math.ceil(windowMs / 1000) };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: limit - existing.count,
    retryAfterSeconds: Math.ceil((existing.resetAt - now) / 1000),
  };
}

/** Extract client IP from platform/proxy headers (first hop). */
export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return headers.get("x-real-ip")?.trim() || "unknown";
}
