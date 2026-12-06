import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  Circle,
  Clock3,
  Inbox,
  Plus,
  Sparkles,
} from "lucide-react";
import { getRepository } from "@/lib/db";
import { isResendConfigured } from "@/lib/env";
import { getMissingLaunchItems, getSiteSettings } from "@/lib/site-content";
import { formatDateTime, formatDisplayDate } from "@/lib/utils";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { EnquiryStatusBadge } from "@/components/admin/status-badge";
import { ButtonLink } from "@/components/ui/button";

export const metadata = { title: "Overview" };

export default async function AdminOverviewPage() {
  const [repo, settings] = await Promise.all([getRepository(), getSiteSettings()]);
  const [stats, recentEnquiries, apartments] = await Promise.all([
    repo.getDashboardStats(),
    repo.listEnquiries(),
    repo.listApartments({ includeUnpublished: true }),
  ]);

  const hasConfirmedApartment = apartments.some((a) => a.isPublished && !a.isPlaceholder);
  const missingItems = getMissingLaunchItems(settings, hasConfirmedApartment);
  if (!isResendConfigured()) missingItems.push("Resend API key & verified sender (email alerts)");
  const totalChecklist = missingItems.length + (7 - Math.min(7, missingItems.length));

  const cards = [
    { label: "New enquiries", value: stats.newEnquiries, icon: Sparkles, href: "/admin/enquiries?status=new", accent: true },
    { label: "In progress", value: stats.inProgressEnquiries, icon: Clock3, href: "/admin/enquiries?status=in_progress" },
    { label: "Upcoming confirmed arrivals", value: stats.upcomingArrivals, icon: CalendarCheck2, href: "/admin/enquiries?status=confirmed" },
    { label: "Published apartments", value: stats.publishedApartments, icon: Building2, href: "/admin/apartments" },
  ];

  return (
    <div>
      <AdminPageHeader
        title="Overview"
        description="Monitor incoming stay enquiries, keep listings accurate and track pre-launch readiness."
        action={
          <ButtonLink href="/admin/apartments/new" size="sm">
            <Plus className="h-4 w-4" /> Add Apartment
          </ButtonLink>
        }
      />

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, href, accent }) => (
          <Link
            key={label}
            href={href}
            className="group border border-sand bg-white p-5 transition-shadow hover:shadow-soft"
          >
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold uppercase tracking-[0.1em] text-stone">{label}</span>
              <Icon className={accent ? "h-4 w-4 text-brass-deep" : "h-4 w-4 text-stone/60"} />
            </div>
            <p className="mt-3 font-serif text-[2.75rem] font-semibold leading-none text-charcoal">{value}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-stone group-hover:text-charcoal">
              View details <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid items-start gap-8 xl:grid-cols-12">
        {/* Recent enquiries */}
        <section aria-labelledby="recent-enquiries" className="border border-sand bg-white xl:col-span-8">
          <div className="flex items-center justify-between border-b border-sand px-5 py-4">
            <h2 id="recent-enquiries" className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.12em] text-charcoal">
              <Inbox className="h-4 w-4 text-brass-deep" /> Latest enquiries
            </h2>
            <Link href="/admin/enquiries" className="text-[12px] font-semibold text-brass-deep hover:underline">
              View all ({stats.totalEnquiries})
            </Link>
          </div>

          {recentEnquiries.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Inbox className="mx-auto h-8 w-8 text-sand-deep" />
              <h3 className="mt-3 font-serif text-2xl font-medium text-charcoal">No enquiries yet</h3>
              <p className="mx-auto mt-2 max-w-sm text-[13.5px] text-stone">
                When guests submit the booking enquiry form on your website, their requests will
                appear here with contact details and dates.
              </p>
              <Link
                href="/enquire"
                target="_blank"
                className="mt-4 inline-flex items-center gap-1 text-[12.5px] font-semibold text-brass-deep hover:underline"
              >
                Preview the guest enquiry form <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-sand">
              {recentEnquiries.slice(0, 6).map((enquiry) => (
                <li key={enquiry.id}>
                  <Link
                    href={`/admin/enquiries/${enquiry.id}`}
                    className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-linen/50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-[12px] font-bold text-charcoal">{enquiry.reference}</span>
                        <EnquiryStatusBadge status={enquiry.status} />
                      </div>
                      <p className="mt-1.5 text-[14px] font-semibold text-charcoal">
                        {enquiry.fullName} · {enquiry.apartmentName}
                      </p>
                      <p className="mt-0.5 text-[12.5px] text-stone">
                        {formatDisplayDate(enquiry.checkIn)} → {formatDisplayDate(enquiry.checkOut)} · {enquiry.guests} guests
                      </p>
                    </div>
                    <span className="text-[11.5px] text-stone sm:text-right">{formatDateTime(enquiry.createdAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Launch readiness */}
        <aside aria-labelledby="launch-readiness" className="border border-sand bg-white p-6 xl:col-span-4">
          <div className="flex items-center justify-between">
            <h2 id="launch-readiness" className="text-[13px] font-bold uppercase tracking-[0.12em] text-charcoal">
              Launch readiness
            </h2>
            <span className="rounded-full bg-linen px-2.5 py-1 text-[11px] font-bold text-brass-deep">
              {missingItems.length === 0 ? "Ready" : `${missingItems.length} pending`}
            </span>
          </div>
          <p className="mt-2 text-[13px] leading-relaxed text-stone">
            {missingItems.length === 0
              ? "All core business details are populated. Turn off Pre-launch preview in Website Settings when you're ready."
              : "Complete these items before switching off the pre-launch placeholder notice:"}
          </p>
          <ul className="mt-4 space-y-2.5">
            {missingItems.length === 0 ? (
              <li className="flex items-start gap-2 text-[13px] text-sage">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> All checks complete
              </li>
            ) : (
              missingItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[13px] text-charcoal/85">
                  <Circle className="mt-1 h-3 w-3 shrink-0 text-brass" />
                  {item}
                </li>
              ))
            )}
          </ul>
          <div className="mt-5 border-t border-sand pt-4">
            <Link
              href="/admin/settings"
              className="inline-flex items-center gap-1.5 text-[12.5px] font-bold uppercase tracking-[0.12em] text-forest hover:text-brass-deep"
            >
              Update website settings <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <p className="sr-only">{totalChecklist} launch checklist groups evaluated.</p>
        </aside>
      </div>
    </div>
  );
}
