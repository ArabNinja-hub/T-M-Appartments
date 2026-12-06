import { NextResponse } from "next/server";
import { submitBookingEnquiry } from "@/lib/enquiries/service";
import { checkRateLimit, getClientIp, shouldBypassRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 32 * 1024;

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return NextResponse.json(
      { ok: false, error: "Unsupported content type." },
      { status: 415 },
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, error: "Request is too large." },
      { status: 413 },
    );
  }

  const ip = getClientIp(request.headers);
  const rate = shouldBypassRateLimit(request.headers)
    ? { allowed: true, retryAfterSeconds: 0 }
    : checkRateLimit(`enquiry:${ip}`, 6, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `You have submitted several enquiries recently. Please wait ${Math.ceil(rate.retryAfterSeconds / 60)} minutes or message us on WhatsApp.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      },
    );
  }

  let body: unknown;
  try {
    const text = await request.text();
    if (Buffer.byteLength(text, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json({ ok: false, error: "Request is too large." }, { status: 413 });
    }
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  try {
    const result = await submitBookingEnquiry(body);
    if (!result.ok) {
      return NextResponse.json(result, { status: result.fieldErrors ? 400 : 422 });
    }
    return NextResponse.json(result, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("[api/enquiries] Unexpected error:", error);
    return NextResponse.json(
      { ok: false, error: "Something went wrong while submitting your enquiry. Please try again." },
      { status: 500 },
    );
  }
}
