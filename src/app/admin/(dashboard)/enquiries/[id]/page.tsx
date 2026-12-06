import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  ExternalLink,
  Mail,
  MessageSquare,
  Phone,
  Users,
} from "lucide-react";
import { getRepository } from "@/lib/db";
import { calculateNights, formatDateTime, formatDisplayDate, pluralize } from "@/lib/utils";
import { EnquiryStatusForm, GuestReplyPanel } from "@/components/admin/enquiry-manager";
import { EnquiryStatusBadge } from "@/components/admin/status-badge";

export const metadata = { title: "Enquiry Detail" };

export default async function AdminEnquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const repo = await getRepository();
  const enquiry = await repo.getEnquiryById(id);
  if (!enquiry) notFound();

  const apartment = enquiry.apartmentId ? await repo.getApartmentById(enquiry.apartmentId) : null;
  const nights = calculateNights(enquiry.checkIn, enquiry.checkOut);
  const hasCalendarConflict =
    enquiry.apartmentId && enquiry.status !== "confirmed"
      ? await repo.hasAvailabilityConflict(enquiry.apartmentId, enquiry.checkIn, enquiry.checkOut)
      : false;

  return (
    <div>
      <Link
        href="/admin/enquiries"
        className="mb-5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-stone hover:text-charcoal"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to all enquiries
      </Link>

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[12px] font-bold tracking-wide text-brass-deep">{enquiry.reference}</span>
            <EnquiryStatusBadge status={enquiry.status} />
          </div>
          <h1 className="mt-2 font-serif text-[2.25rem] font-medium leading-tight text-charcoal">
            {enquiry.fullName}
          </h1>
          <p className="mt-1 text-[13.5px] text-stone">
            Submitted {formatDateTime(enquiry.createdAt)} · Last updated {formatDateTime(enquiry.updatedAt)}
          </p>
        </div>
      </div>

      {hasCalendarConflict && (
        <div role="alert" className="mb-6 border border-terracotta/30 bg-terracotta/[0.06] px-5 py-3.5 text-[13.5px] text-terracotta">
          <strong>Calendar warning:</strong> These dates overlap a manually blocked period for this
          apartment. Check Availability &amp; Blocks before offering these dates.
        </div>
      )}

      <div className="grid items-start gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Stay details */}
          <section aria-labelledby="stay-details" className="border border-sand bg-white p-6">
            <h2 id="stay-details" className="text-[12px] font-bold uppercase tracking-[0.14em] text-charcoal">
              Requested stay
            </h2>
            <dl className="mt-4 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <dt className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-stone">Apartment</dt>
                <dd className="mt-1 font-serif text-2xl font-semibold text-charcoal">{enquiry.apartmentName}</dd>
                {apartment && (
                  <Link
                    href={`/admin/apartments/${apartment.id}`}
                    className="mt-1 inline-flex items-center gap-1 text-[12px] font-semibold text-brass-deep hover:underline"
                  >
                    Edit this listing <ExternalLink className="h-3 w-3" />
                  </Link>
                )}
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-stone">
                  <CalendarDays className="h-3.5 w-3.5" /> Check-in
                </dt>
                <dd className="mt-1 text-[15px] font-semibold text-charcoal">{formatDisplayDate(enquiry.checkIn)}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-stone">
                  <CalendarDays className="h-3.5 w-3.5" /> Check-out ({nights} {pluralize(nights, "night")})
                </dt>
                <dd className="mt-1 text-[15px] font-semibold text-charcoal">{formatDisplayDate(enquiry.checkOut)}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-stone">
                  <Users className="h-3.5 w-3.5" /> Guests
                </dt>
                <dd className="mt-1 text-[15px] font-semibold text-charcoal">
                  {enquiry.guests} {pluralize(enquiry.guests, "guest")}
                  {apartment && enquiry.guests > apartment.maxGuests && (
                    <span className="ml-2 text-[12px] text-terracotta">(exceeds current max {apartment.maxGuests})</span>
                  )}
                </dd>
              </div>
            </dl>
          </section>

          {/* Guest message */}
          <section aria-labelledby="guest-message" className="border border-sand bg-white p-6">
            <h2 id="guest-message" className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.14em] text-charcoal">
              <MessageSquare className="h-4 w-4 text-brass-deep" /> Guest message
            </h2>
            {enquiry.message ? (
              <p className="mt-3 whitespace-pre-wrap text-[14.5px] leading-relaxed text-charcoal/90">{enquiry.message}</p>
            ) : (
              <p className="mt-3 text-[13.5px] italic text-stone">No additional message was provided.</p>
            )}
          </section>

          {/* Guest contact */}
          <section aria-labelledby="guest-contact" className="border border-sand bg-white p-6">
            <h2 id="guest-contact" className="text-[12px] font-bold uppercase tracking-[0.14em] text-charcoal">
              Guest contact details
            </h2>
            <div className="mt-4 space-y-3 text-[14px]">
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-stone" />
                <a href={`mailto:${enquiry.email}`} className="text-charcoal hover:underline">{enquiry.email}</a>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-stone" />
                <a href={`tel:${enquiry.phone.replace(/[^+\d]/g, "")}`} className="text-charcoal hover:underline">{enquiry.phone}</a>
              </p>
              <p className="text-[13px] text-stone">
                Preferred reply method: <strong className="capitalize text-charcoal">{enquiry.preferredContact}</strong>
              </p>
            </div>
          </section>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <EnquiryStatusForm enquiry={enquiry} />
          <GuestReplyPanel enquiry={enquiry} />
        </div>
      </div>
    </div>
  );
}
