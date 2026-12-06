import Link from "next/link";
import { ArrowRight, Inbox, Search } from "lucide-react";
import { getRepository } from "@/lib/db";
import {
  ENQUIRY_STATUS_LABELS,
  type EnquiryFilters,
  type EnquiryStatus,
} from "@/lib/types";
import { calculateNights, cn, formatDateTime, formatDisplayDate, pluralize } from "@/lib/utils";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { EnquiryStatusBadge } from "@/components/admin/status-badge";
import { SubmitButton } from "@/components/admin/action-feedback";

export const metadata = { title: "Enquiries" };

const VALID_STATUSES = Object.keys(ENQUIRY_STATUS_LABELS) as EnquiryStatus[];

export default async function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const params = await searchParams;
  const status =
    params.status && VALID_STATUSES.includes(params.status as EnquiryStatus)
      ? (params.status as EnquiryStatus)
      : "all";
  const search = (params.q ?? "").trim();

  const filters: EnquiryFilters = { status, search };
  const repo = await getRepository();
  const enquiries = await repo.listEnquiries(filters);

  const tabs: Array<{ value: EnquiryStatus | "all"; label: string }> = [
    { value: "all", label: "All" },
    { value: "new", label: "New" },
    { value: "in_progress", label: "Checking" },
    { value: "awaiting_guest", label: "Awaiting guest" },
    { value: "confirmed", label: "Confirmed" },
    { value: "declined", label: "Declined" },
    { value: "archived", label: "Archived" },
  ];

  const tabHref = (value: string) => {
    const sp = new URLSearchParams();
    if (value !== "all") sp.set("status", value);
    if (search) sp.set("q", search);
    const qs = sp.toString();
    return `/admin/enquiries${qs ? `?${qs}` : ""}`;
  };

  return (
    <div>
      <AdminPageHeader
        title="Booking Enquiries"
        description="Review guest requests, verify availability against your calendars, and track every conversation through to confirmation."
      />

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Filter enquiries by status" className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => (
            <Link
              key={tab.value}
              href={tabHref(tab.value)}
              aria-current={status === tab.value ? "page" : undefined}
              className={cn(
                "rounded-[2px] border px-3 py-1.5 text-[12px] font-semibold transition-colors",
                status === tab.value
                  ? "border-forest bg-forest text-ivory"
                  : "border-sand-deep bg-white text-charcoal hover:border-charcoal",
              )}
            >
              {tab.label}
            </Link>
          ))}
        </nav>

        <form method="GET" action="/admin/enquiries" className="flex gap-2">
          {status !== "all" && <input type="hidden" name="status" value={status} />}
          <div className="relative flex-1 sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
            <label htmlFor="enquiry-search" className="sr-only">
              Search enquiries
            </label>
            <input
              id="enquiry-search"
              name="q"
              type="search"
              defaultValue={search}
              placeholder="Name, email, phone or reference…"
              className="field-input pl-9"
            />
          </div>
          <SubmitButton variant="secondary" pendingLabel="Searching…">
            Search
          </SubmitButton>
        </form>
      </div>

      {enquiries.length === 0 ? (
        <div className="border border-sand bg-white px-6 py-16 text-center">
          <Inbox className="mx-auto h-8 w-8 text-sand-deep" />
          <h2 className="mt-3 font-serif text-2xl font-medium text-charcoal">No matching enquiries</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-stone">
            {search || status !== "all"
              ? "Try clearing your search or choosing a different status filter."
              : "New booking enquiries submitted through the website will appear here automatically."}
          </p>
          {(search || status !== "all") && (
            <Link href="/admin/enquiries" className="mt-4 inline-block text-sm font-semibold text-brass-deep hover:underline">
              Clear filters
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto border border-sand bg-white md:block">
            <table className="w-full text-left text-[13.5px]">
              <caption className="sr-only">
                {enquiries.length} booking {pluralize(enquiries.length, "enquiry", "enquiries")}
              </caption>
              <thead>
                <tr className="border-b border-sand bg-linen/60 text-[11px] font-bold uppercase tracking-[0.12em] text-stone">
                  <th scope="col" className="px-4 py-3">Reference</th>
                  <th scope="col" className="px-4 py-3">Guest</th>
                  <th scope="col" className="px-4 py-3">Apartment</th>
                  <th scope="col" className="px-4 py-3">Stay dates</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3">Received</th>
                  <th scope="col" className="px-4 py-3"><span className="sr-only">Open</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand">
                {enquiries.map((enquiry) => {
                  const nights = calculateNights(enquiry.checkIn, enquiry.checkOut);
                  return (
                    <tr key={enquiry.id} className="transition-colors hover:bg-linen/40">
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[12px] font-bold text-charcoal">
                        <Link href={`/admin/enquiries/${enquiry.id}`} className="hover:underline">
                          {enquiry.reference}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-charcoal">{enquiry.fullName}</p>
                        <p className="text-[12px] text-stone">{enquiry.phone}</p>
                      </td>
                      <td className="max-w-[200px] px-4 py-3.5 text-charcoal/85">
                        <p className="truncate">{enquiry.apartmentName}</p>
                        <p className="text-[12px] text-stone">{enquiry.guests} guests · {enquiry.preferredContact}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <p className="text-charcoal">{enquiry.checkIn} → {enquiry.checkOut}</p>
                        <p className="text-[12px] text-stone">{nights} {pluralize(nights, "night")}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <EnquiryStatusBadge status={enquiry.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-[12px] text-stone">
                        {formatDateTime(enquiry.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          href={`/admin/enquiries/${enquiry.id}`}
                          aria-label={`Open enquiry ${enquiry.reference}`}
                          className="inline-flex h-8 w-8 items-center justify-center text-charcoal hover:bg-linen"
                        >
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="space-y-3 md:hidden">
            {enquiries.map((enquiry) => (
              <li key={enquiry.id} className="border border-sand bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[12px] font-bold">{enquiry.reference}</span>
                  <EnquiryStatusBadge status={enquiry.status} />
                </div>
                <p className="mt-2 text-[15px] font-semibold text-charcoal">{enquiry.fullName}</p>
                <p className="text-[13px] text-stone">{enquiry.apartmentName}</p>
                <p className="mt-1 text-[12.5px] text-stone">
                  {formatDisplayDate(enquiry.checkIn)} → {formatDisplayDate(enquiry.checkOut)} · {enquiry.guests} guests
                </p>
                <Link
                  href={`/admin/enquiries/${enquiry.id}`}
                  className="mt-3 inline-flex min-h-[38px] items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-forest"
                >
                  Open enquiry <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
