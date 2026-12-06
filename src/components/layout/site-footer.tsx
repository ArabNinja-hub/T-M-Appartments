import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { FOOTER_EXPLORE_NAV } from "@/config/navigation";
import { PLACEHOLDER_LABELS } from "@/config/site";
import { formatFullAddress } from "@/lib/site-content";
import type { Apartment, SiteSettings } from "@/lib/types";
import { buildTelUrl } from "@/lib/whatsapp";
import { ButtonLink } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { BrandMark } from "./brand-mark";

export function SiteFooter({
  settings,
  apartments,
}: {
  settings: SiteSettings;
  apartments: Apartment[];
}) {
  const year = new Date().getFullYear();
  const telUrl = buildTelUrl(settings.phone);
  const address = formatFullAddress(settings);
  const hasStayTimes = Boolean(settings.checkInTime || settings.checkOutTime);

  return (
    <footer className="bg-forest text-ivory pb-[76px] md:pb-0" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Contact and site information
      </h2>

      {/* Pre-footer conversion band */}
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-8 px-5 py-14 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12 lg:py-16">
          <div className="max-w-xl">
            <p className="eyebrow text-brass-light">Plan your stay</p>
            <p className="mt-3 font-serif text-3xl leading-tight font-medium sm:text-4xl">
              Tell us your dates. We&apos;ll check availability and tailor a quote for you.
            </p>
            <p className="mt-3 text-sm text-ivory/70">
              Every enquiry is reviewed personally — no instant-booking guesswork, no obligation.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
            <ButtonLink href="/enquire" variant="light" size="lg" withArrow>
              Start an Enquiry
            </ButtonLink>
            <WhatsAppButton
              number={settings.whatsapp}
              context={{ type: "general" }}
              label="Chat on WhatsApp"
              variant="outline-light"
              size="lg"
            />
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1280px] gap-12 px-5 py-14 sm:px-8 md:grid-cols-2 lg:grid-cols-12 lg:px-12 lg:py-16">
        <div className="lg:col-span-4">
          <BrandMark light />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/70">
            Self-contained apartment accommodation for business travel, family visits and extended
            stays — with direct, personal assistance from first enquiry to arrival.
          </p>
        </div>

        <div className="lg:col-span-2">
          <h3 className="eyebrow text-brass-light">Explore</h3>
          <ul className="mt-5 space-y-2.5">
            {FOOTER_EXPLORE_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex py-0.5 text-sm text-ivory/75 transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="eyebrow text-brass-light">Stay With Us</h3>
          <ul className="mt-5 space-y-2.5">
            {apartments.slice(0, 4).map((apt) => (
              <li key={apt.id}>
                <Link
                  href={`/accommodation/${apt.slug}`}
                  className="inline-flex py-0.5 text-sm text-ivory/75 transition-colors hover:text-white"
                >
                  {apt.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/accommodation"
                className="inline-flex py-0.5 text-sm font-semibold text-brass-light transition-colors hover:text-white"
              >
                View all apartments
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-4">
          <h3 className="eyebrow text-brass-light">Contact</h3>
          <ul className="mt-5 space-y-4 text-sm">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brass-light" aria-hidden="true" />
              <span className={address ? "text-ivory/80" : "text-ivory/55 italic"}>
                {address || PLACEHOLDER_LABELS.address}
              </span>
            </li>
            <li className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brass-light" aria-hidden="true" />
              {telUrl ? (
                <a href={telUrl} className="text-ivory/80 hover:text-white hover:underline underline-offset-4">
                  {settings.phone}
                </a>
              ) : (
                <span className="text-ivory/55 italic">{PLACEHOLDER_LABELS.phone}</span>
              )}
            </li>
            <li className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brass-light" aria-hidden="true" />
              {settings.email ? (
                <a
                  href={`mailto:${settings.email}`}
                  className="break-all text-ivory/80 hover:text-white hover:underline underline-offset-4"
                >
                  {settings.email}
                </a>
              ) : (
                <span className="text-ivory/55 italic">{PLACEHOLDER_LABELS.email}</span>
              )}
            </li>
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brass-light" aria-hidden="true" />
              <span className={hasStayTimes ? "text-ivory/80" : "text-ivory/55 italic"}>
                {hasStayTimes
                  ? `Check-in: ${settings.checkInTime || "TBC"} · Check-out: ${settings.checkOutTime || "TBC"}`
                  : "Check-in & check-out times to be confirmed"}
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-5 py-6 text-[12px] text-ivory/55 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <p>© {year} T &amp; M Apartments. All rights reserved.</p>
          <p>All booking enquiries are subject to availability verification before confirmation.</p>
        </div>
      </div>
    </footer>
  );
}
