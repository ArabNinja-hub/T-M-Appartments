import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { isValidISODate } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Advisory availability check against host-marked blocked dates.
 * NEVER implies a guaranteed reservation: a clear result only means no
 * manually blocked period overlaps; the host still verifies availability.
 */
export async function GET(request: Request) {
  const ip = getClientIp(request.headers);
  const rate = checkRateLimit(`availability:${ip}`, 60, 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const { searchParams } = new URL(request.url);
  const apartmentId = searchParams.get("apartmentId") ?? "";
  const checkIn = searchParams.get("checkIn") ?? "";
  const checkOut = searchParams.get("checkOut") ?? "";

  if (!apartmentId || !isValidISODate(checkIn) || !isValidISODate(checkOut) || checkOut <= checkIn) {
    return NextResponse.json({ error: "Provide apartmentId and valid check-in/check-out dates." }, { status: 400 });
  }

  const repo = await getRepository();
  const apartment = await repo.getApartmentById(apartmentId);
  if (!apartment || !apartment.isPublished) {
    return NextResponse.json({ error: "Apartment not found." }, { status: 404 });
  }

  const hasKnownConflict = await repo.hasAvailabilityConflict(apartmentId, checkIn, checkOut);
  return NextResponse.json(
    {
      apartmentId,
      maxGuests: apartment.maxGuests,
      hasKnownConflict,
      message: hasKnownConflict
        ? "These dates overlap a period currently marked unavailable. You can still enquire about waitlist options or alternative apartments."
        : "No blocked dates on record for this period. Our team will still verify live availability before confirming.",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
