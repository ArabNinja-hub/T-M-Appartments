import { Suspense } from "react";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PLACEHOLDER_LABELS } from "@/config/site";
import { getRepository } from "@/lib/db";
import { buildPageMetadata } from "@/lib/seo";
import { formatFullAddress, getSiteSettings } from "@/lib/site-content";
import { buildTelUrl } from "@/lib/whatsapp";
import { MapPanel } from "@/components/contact/map-panel";
import { EnquiryForm } from "@/components/enquiry/enquiry-form";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";

export const metadata = buildPageMetadata({
  title: "Contact & Location",
  description:
    "Contact T & M Apartments by phone, WhatsApp or booking enquiry form. Ask about availability, rates, directions and check-in arrangements.",
  path: "/contact",
});

export default async function ContactPage({
  searchParams,
}: {
  searchParams?: Promise<{ apartment?: string }>;
}) {
  const isStaticSite = process.env.NEXT_PUBLIC_STATIC_SITE === "1";
  const { apartment } =
    !isStaticSite && searchParams ? await searchParams : { apartment: undefined };
  const [settings, repo] = await Promise.all([getSiteSettings(), getRepository()]);
  const apartments = await repo.listApartments();
  const enquiryOptions = apartments.map((a) => ({
    id: a.id,
    slug: a.slug,
    name: a.name,
    maxGuests: a.maxGuests,
  }));
  const telUrl = buildTelUrl(settings.phone);
  const address = formatFullAddress(settings);

  return (
    <>
      <PageHero
        compact
        eyebrow="Contact Us"
        title="We're here to help you plan your stay."
        description="Ask a question, request apartment details or send your dates for an availability check — whichever way you prefer to reach us."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />

      <section aria-label="Direct contact options" className="py-14 sm:py-20">
        <Container>
          <div className="grid gap-5 md:grid-cols-3">
            {/* Phone */}
            <div className="flex flex-col border border-sand bg-white p-7 transition-all duration-300 hover:-translate-y-0.5 hover:border-brass/50 hover:shadow-soft sm:p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-linen text-brass-deep ring-1 ring-sand">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-5 font-serif text-[1.75rem] font-semibold text-charcoal">Call us</h2>
              <p className="mt-2 flex-1 text-sm text-stone">
                Speak directly with our team about availability, arrival times or group bookings.
              </p>
              {telUrl ? (
                <a
                  href={telUrl}
                  className="mt-5 inline-flex text-[15px] font-semibold text-charcoal underline-offset-4 hover:underline"
                >
                  {settings.phone}
                </a>
              ) : (
                <p className="mt-5 text-[13px] italic text-brass-deep">{PLACEHOLDER_LABELS.phone}</p>
              )}
            </div>

            {/* WhatsApp */}
            <div className="brass-top-edge flex flex-col border border-sand bg-white p-7 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft sm:p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-whatsapp/10 text-whatsapp ring-1 ring-whatsapp/20">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-5 font-serif text-[1.75rem] font-semibold text-charcoal">WhatsApp</h2>
              <p className="mt-2 flex-1 text-sm text-stone">
                Message us for quick questions, directions or help choosing the right apartment.
              </p>
              <div className="mt-5 self-start">
                <WhatsAppButton
                  number={settings.whatsapp}
                  context={{ type: "general" }}
                  label={settings.whatsapp ? settings.whatsapp : "Start a WhatsApp request"}
                  size="sm"
                />
              </div>
            </div>

            {/* Email */}
            <div className="flex flex-col border border-sand bg-white p-7 transition-all duration-300 hover:-translate-y-0.5 hover:border-brass/50 hover:shadow-soft sm:p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-linen text-brass-deep ring-1 ring-sand">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-5 font-serif text-[1.75rem] font-semibold text-charcoal">Email</h2>
              <p className="mt-2 flex-1 text-sm text-stone">
                Prefer writing? Email us your itinerary or corporate accommodation requirements.
              </p>
              {settings.email ? (
                <a
                  href={`mailto:${settings.email}`}
                  className="mt-5 inline-flex break-all text-[15px] font-semibold text-charcoal underline-offset-4 hover:underline"
                >
                  {settings.email}
                </a>
              ) : (
                <p className="mt-5 text-[13px] italic text-brass-deep">{PLACEHOLDER_LABELS.email}</p>
              )}
            </div>
          </div>

          {/* Enquiry form + location sidebar */}
          <div className="mt-16 grid items-start gap-12 lg:grid-cols-12">
            <div className="brass-top-edge border border-sand bg-white p-6 shadow-lift sm:p-10 lg:col-span-7">
              <p className="eyebrow text-brass-deep">Booking &amp; general enquiries</p>
              <h2 id="contact-form-heading" className="mt-3 font-serif text-3xl font-medium text-charcoal sm:text-4xl">
                Send us your stay details.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-stone">
                Complete the form below and we&apos;ll check availability and reply using your
                preferred contact method.
                {settings.responseTimeNote ? ` ${settings.responseTimeNote}` : ""}
              </p>
              <div className="mt-8">
                <Suspense fallback={<div className="min-h-[520px]" aria-hidden="true" />}>
                  <EnquiryForm
                    apartments={enquiryOptions}
                    initialApartmentId={apartment ?? ""}
                    headingId="contact-form-heading"
                    businessWhatsApp={settings.whatsapp}
                    businessEmail={settings.email}
                  />
                </Suspense>
              </div>
            </div>

            <div className="space-y-8 lg:col-span-5">
              <div>
                <h2 className="font-serif text-3xl font-medium text-charcoal">Find us &amp; plan arrival</h2>
                <p className="mt-3 text-sm leading-relaxed text-stone">
                  Full directions and arrival coordination are shared directly once your stay
                  details are confirmed.
                </p>
                <div className="mt-6">
                  <MapPanel settings={settings} />
                </div>
              </div>

              <div className="border border-sand border-l-2 border-l-brass bg-linen/60 p-7">
                <h3 className="font-serif text-2xl font-semibold text-charcoal">Practical details</h3>
                <dl className="mt-4 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brass-deep" aria-hidden="true" />
                    <div>
                      <dt className="font-semibold text-charcoal">Address</dt>
                      <dd className={address ? "mt-0.5 text-stone" : "mt-0.5 italic text-brass-deep"}>
                        {address || PLACEHOLDER_LABELS.address}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brass-deep" aria-hidden="true" />
                    <div>
                      <dt className="font-semibold text-charcoal">Check-in / Check-out</dt>
                      <dd
                        className={
                          settings.checkInTime || settings.checkOutTime
                            ? "mt-0.5 text-stone"
                            : "mt-0.5 italic text-brass-deep"
                        }
                      >
                        {settings.checkInTime || settings.checkOutTime
                          ? `Check-in: ${settings.checkInTime || "TBC"} · Check-out: ${settings.checkOutTime || "TBC"}`
                          : "Times to be confirmed — early/late requests welcome on enquiry"}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
