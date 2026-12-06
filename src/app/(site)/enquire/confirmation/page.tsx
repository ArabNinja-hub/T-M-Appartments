import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Home,
  Info,
  Users,
} from "lucide-react";
import { getRepository } from "@/lib/db";
import { isValidEnquiryReference } from "@/lib/enquiries/reference";
import { getSiteSettings } from "@/lib/site-content";
import { calculateNights, formatDateTime, formatDisplayDate, pluralize } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";

export const metadata: Metadata = {
  title: "Enquiry Received",
  description: "Your booking enquiry receipt for T & M Apartments.",
  robots: { index: false, follow: false },
};

const CONTACT_METHOD_LABEL = {
  whatsapp: "WhatsApp",
  phone: "a phone call",
  email: "email",
} as const;

export default async function EnquiryConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;
  const reference = (ref ?? "").trim().toUpperCase();

  if (!reference || !isValidEnquiryReference(reference)) {
    return (
      <ConfirmationShell>
        <Info className="mx-auto h-10 w-10 text-brass-deep" aria-hidden="true" />
        <h1 className="mt-5 text-center font-serif text-4xl font-medium text-charcoal">
          Enquiry receipt lookup
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-center text-[15px] leading-relaxed text-stone">
          {reference
            ? "That reference number doesn't match our TM-YYYYMMDD-XXXX format. Please check the link in your acknowledgement email."
            : "To view a receipt, open the confirmation link provided after submitting your enquiry. If you haven't enquired yet, send us your dates below."}
        </p>
        <div className="mt-8 flex justify-center">
          <ButtonLink href="/enquire" withArrow>
            Start a Booking Enquiry
          </ButtonLink>
        </div>
      </ConfirmationShell>
    );
  }

  const repo = await getRepository();
  const receipt = await repo.getPublicReceiptByReference(reference);
  const settings = await getSiteSettings();

  if (!receipt) {
    return (
      <ConfirmationShell>
        <Info className="mx-auto h-10 w-10 text-brass-deep" aria-hidden="true" />
        <h1 className="mt-5 text-center font-serif text-4xl font-medium text-charcoal">
          We couldn&apos;t find that enquiry.
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-center text-[15px] leading-relaxed text-stone">
          No enquiry matches reference <strong className="text-charcoal">{reference}</strong>. Please
          check the reference in your confirmation email, or submit a new enquiry.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/enquire">Submit a New Enquiry</ButtonLink>
          <ButtonLink href="/contact" variant="secondary">
            Contact Us
          </ButtonLink>
        </div>
      </ConfirmationShell>
    );
  }

  const nights = calculateNights(receipt.checkIn, receipt.checkOut);

  return (
    <ConfirmationShell wide>
      <div className="text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-sage/25 bg-sage/10 text-sage">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </span>
        <p className="eyebrow mt-6 text-sage">Enquiry successfully submitted</p>
        <h1 className="mt-3 font-serif text-[2.5rem] leading-[1.08] font-medium text-charcoal sm:text-[3.25rem]">
          Thank you, {receipt.fullName.split(" ")[0]}. We&apos;ve received your request.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-[15.5px] leading-relaxed text-stone">
          Your enquiry reference is{" "}
          <strong className="font-mono text-[15px] font-bold tracking-wide text-charcoal" data-testid="enquiry-reference">
            {receipt.reference}
          </strong>
          . Please quote this if you contact us about your stay.
        </p>
      </div>

      {/* Explicit non-confirmation notice */}
      <div
        role="status"
        className="mt-8 flex items-start gap-3.5 border border-brass/45 bg-[#fbf6ea] p-5 text-left"
      >
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-brass-deep" aria-hidden="true" />
        <div>
          <h2 className="text-[15px] font-bold text-charcoal">This is not a confirmed reservation yet.</h2>
          <p className="mt-1 text-[14px] leading-relaxed text-stone">
            Your apartment is not held or booked until our team verifies availability and confirms
            your stay with you directly. We will contact you via{" "}
            <strong className="text-charcoal">{CONTACT_METHOD_LABEL[receipt.preferredContact]}</strong>{" "}
            with availability and a tailored quote.
          </p>
        </div>
      </div>

      {/* Receipt summary */}
      <div className="mt-8 border border-sand bg-white text-left">
        <div className="flex flex-col gap-1 border-b border-sand bg-linen/60 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-charcoal">Enquiry summary</h2>
          <span className="text-[12px] text-stone">Submitted {formatDateTime(receipt.createdAt)}</span>
        </div>
        <dl className="grid gap-6 px-6 py-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-stone">Apartment preference</dt>
            <dd className="mt-1 font-serif text-2xl font-semibold text-charcoal">{receipt.apartmentName}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-stone">
              <CalendarDays className="h-3.5 w-3.5" /> Check-in
            </dt>
            <dd className="mt-1 text-[15px] font-semibold text-charcoal">{formatDisplayDate(receipt.checkIn)}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-stone">
              <CalendarDays className="h-3.5 w-3.5" /> Check-out ({nights} {pluralize(nights, "night")})
            </dt>
            <dd className="mt-1 text-[15px] font-semibold text-charcoal">{formatDisplayDate(receipt.checkOut)}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-stone">
              <Users className="h-3.5 w-3.5" /> Guests
            </dt>
            <dd className="mt-1 text-[15px] font-semibold text-charcoal">
              {receipt.guests} {pluralize(receipt.guests, "guest")}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-stone">Preferred reply method</dt>
            <dd className="mt-1 text-[15px] font-semibold capitalize text-charcoal">{receipt.preferredContact}</dd>
          </div>
        </dl>
      </div>

      {/* Actions */}
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <WhatsAppButton
          number={settings.whatsapp}
          context={{ type: "enquiry_followup", receipt }}
          label="Send Reference on WhatsApp"
          size="lg"
          fallbackHref={`/contact?apartment=&ref=${encodeURIComponent(receipt.reference)}`}
        />
        <ButtonLink href="/accommodation" variant="secondary" size="lg" withArrow>
          Explore More Apartments
        </ButtonLink>
      </div>

      <div className="mt-10 border-t border-sand pt-6 text-center text-[13px] text-stone">
        <p>
          Need to change your dates or guest count?{" "}
          <Link href="/contact" className="font-semibold text-charcoal underline underline-offset-4">
            Contact our team
          </Link>{" "}
          and quote <strong>{receipt.reference}</strong>.
        </p>
        <Link
          href="/"
          className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.14em] text-stone hover:text-charcoal"
        >
          <Home className="h-3.5 w-3.5" /> Back to homepage <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </ConfirmationShell>
  );
}

function ConfirmationShell({
  children,
  wide = false,
}: {
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <section className="bg-linen/35 py-14 sm:py-24">
      <Container className={wide ? "max-w-3xl" : "max-w-2xl"}>
        <div className="brass-top-edge border border-sand bg-ivory p-6 shadow-lift sm:p-10">
          {children}
        </div>
      </Container>
    </section>
  );
}
