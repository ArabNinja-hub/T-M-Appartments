import { Suspense } from "react";
import { CalendarCheck, CheckCircle2, CreditCard, MessageSquareReply } from "lucide-react";
import { getRepository } from "@/lib/db";
import { buildPageMetadata } from "@/lib/seo";
import { getSiteSettings } from "@/lib/site-content";
import type { PreferredContactMethod } from "@/lib/types";
import { EnquiryForm } from "@/components/enquiry/enquiry-form";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";

export const metadata = buildPageMetadata({
  title: "Booking Enquiry",
  description:
    "Send a booking enquiry to T & M Apartments. Choose your apartment, check-in and check-out dates and guest count — we verify availability and reply with a tailored quote.",
  path: "/enquire",
});

interface EnquireSearchParams {
  apartment?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: string;
  preferredContact?: string;
}

const NEXT_STEPS = [
  {
    icon: CalendarCheck,
    title: "1. We check live availability",
    body: "Your request goes directly to our team. We verify that your chosen apartment is free for every night of your stay.",
  },
  {
    icon: MessageSquareReply,
    title: "2. You receive a clear quote",
    body: "We reply via your preferred contact method with the total rate, stay details and answers to any questions you included.",
  },
  {
    icon: CheckCircle2,
    title: "3. You decide & confirm",
    body: "Only once you accept the quote and details do we confirm your reservation and share arrival instructions.",
  },
];

export default async function EnquirePage({
  searchParams,
}: {
  searchParams?: Promise<EnquireSearchParams>;
}) {
  const isStaticSite = process.env.NEXT_PUBLIC_STATIC_SITE === "1";
  const params: EnquireSearchParams =
    !isStaticSite && searchParams ? await searchParams : {};
  const [repo, settings] = await Promise.all([getRepository(), getSiteSettings()]);
  const apartments = await repo.listApartments();
  const enquiryOptions = apartments.map((a) => ({
    id: a.id,
    slug: a.slug,
    name: a.name,
    maxGuests: a.maxGuests,
  }));

  const selectedApartment = apartments.find(
    (a) => a.id === params.apartment || a.slug === params.apartment,
  );
  const parsedGuests = Number.parseInt(params.guests ?? "2", 10);
  const initialGuests = Number.isFinite(parsedGuests) ? parsedGuests : 2;
  const allowedContacts: PreferredContactMethod[] = ["whatsapp", "phone", "email"];
  const preferredContact = allowedContacts.includes(params.preferredContact as PreferredContactMethod)
    ? (params.preferredContact as PreferredContactMethod)
    : "whatsapp";

  return (
    <>
      <PageHero
        compact
        eyebrow="Booking Enquiry"
        title="Let's check your dates."
        description="Tell us when you would like to stay. Every enquiry is personally reviewed — you'll receive availability and a tailored quote before making any commitment."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Booking Enquiry" }]}
      />

      <section className="py-14 sm:py-20">
        <Container>
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-[100px]">
                <p className="eyebrow flex items-center gap-3 text-brass-deep">
                  <span className="inline-block h-px w-7 bg-brass/70" aria-hidden="true" />
                  How it works
                </p>
                <h2 className="mt-3 font-serif text-[2.35rem] leading-[1.08] font-medium tracking-[-0.02em] text-charcoal">
                  No instant charges. <em className="text-brass-deep">No guesswork.</em>
                </h2>
                <p className="mt-4 text-[15px] leading-[1.75] text-stone">
                  Submitting this form sends an enquiry — <strong className="text-charcoal">not a confirmed reservation</strong>.
                  We personally confirm availability before your booking is agreed.
                </p>

                <div className="relative mt-9 space-y-7 before:absolute before:bottom-5 before:left-[21px] before:top-5 before:w-px before:bg-sand-deep/70">
                  {NEXT_STEPS.map(({ icon: Icon, title, body }) => (
                    <div key={title} className="relative flex items-start gap-4">
                      <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sand bg-linen text-brass-deep ring-4 ring-ivory">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="pt-0.5">
                        <h3 className="font-serif text-[1.35rem] font-semibold leading-snug text-charcoal">{title}</h3>
                        <p className="mt-1 text-[13.5px] leading-relaxed text-stone">{body}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-9 border border-sand border-l-2 border-l-brass bg-linen/60 p-6">
                  <div className="flex items-start gap-3">
                    <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-brass-deep" aria-hidden="true" />
                    <div>
                      <h3 className="text-sm font-semibold text-charcoal">No online payment required to enquire</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-stone">
                        We never ask for card details in this form. Payment and deposit arrangements,
                        if applicable, are agreed directly when confirming your stay.
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 border-t border-sand pt-5">
                    <p className="text-[13px] font-semibold text-charcoal">Prefer to message first?</p>
                    <div className="mt-3">
                      <WhatsAppButton
                        number={settings.whatsapp}
                        context={
                          selectedApartment
                            ? {
                                type: "reservation",
                                apartmentName: selectedApartment.name,
                                checkIn: params.checkIn,
                                checkOut: params.checkOut,
                                guests: initialGuests,
                              }
                            : { type: "general" }
                        }
                        label="Ask on WhatsApp"
                        variant="secondary"
                        size="sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="brass-top-edge border border-sand bg-white p-6 shadow-lift sm:p-10 lg:col-span-7">
              <h2 id="enquire-form-heading" className="font-serif text-[2.15rem] font-medium text-charcoal">
                Your stay details
              </h2>
              <p className="mt-2 text-sm text-stone">
                Fields marked <span className="text-terracotta">*</span> are required.
              </p>
              <div className="mt-7">
                <Suspense fallback={<div className="min-h-[520px]" aria-hidden="true" />}>
                  <EnquiryForm
                    apartments={enquiryOptions}
                    initialApartmentId={selectedApartment?.id ?? params.apartment ?? ""}
                    initialCheckIn={params.checkIn ?? ""}
                    initialCheckOut={params.checkOut ?? ""}
                    initialGuests={initialGuests}
                    initialPreferredContact={preferredContact}
                    headingId="enquire-form-heading"
                    businessWhatsApp={settings.whatsapp}
                    businessEmail={settings.email}
                  />
                </Suspense>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
