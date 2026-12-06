import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Bath,
  BedDouble,
  Check,
  Clock,
  Info,
  Maximize,
  ShieldCheck,
  Users,
} from "lucide-react";
import { PLACEHOLDER_LABELS } from "@/config/site";
import { getAmenity } from "@/config/amenities";
import { getRepository } from "@/lib/db";
import { buildApartmentJsonLd, buildPageMetadata } from "@/lib/seo";
import { getSiteSettings } from "@/lib/site-content";
import { cn, pluralize } from "@/lib/utils";
import { ApartmentCard } from "@/components/accommodation/apartment-card";
import { PhotoGallery } from "@/components/accommodation/photo-gallery";
import { PriceDisplay } from "@/components/accommodation/price-display";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { PlaceholderBadge } from "@/components/ui/placeholder-badge";
import { SectionHeading } from "@/components/ui/section-heading";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    const repo = await getRepository();
    const apartments = await repo.listApartments();
    return apartments.map((apt) => ({ slug: apt.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const repo = await getRepository();
  const apartment = await repo.getApartmentBySlug(slug);
  if (!apartment) return { title: "Apartment Not Found" };
  return buildPageMetadata({
    title: `${apartment.name} — Sleeps up to ${apartment.maxGuests}`,
    description: apartment.summary,
    path: `/accommodation/${apartment.slug}`,
    image: apartment.images[0]?.url ?? "/images/placeholders/hero-living.jpg",
  });
}

export default async function ApartmentDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const repo = await getRepository();
  const apartment = await repo.getApartmentBySlug(slug);
  if (!apartment) notFound();

  const [settings, allApartments] = await Promise.all([
    getSiteSettings(),
    repo.listApartments(),
  ]);
  const others = allApartments.filter((a) => a.id !== apartment.id).slice(0, 2);
  const amenities = apartment.amenities
    .map((key) => getAmenity(key))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));
  const paragraphs = apartment.description.split(/\n{2,}/).filter(Boolean);
  const enquiryHref = `/enquire?apartment=${encodeURIComponent(apartment.id)}`;
  const jsonLd = buildApartmentJsonLd(apartment);

  const specs = [
    { icon: Users, label: "Guests", value: `Up to ${apartment.maxGuests} ${pluralize(apartment.maxGuests, "guest")}` },
    { icon: BedDouble, label: "Bedrooms", value: `${apartment.bedrooms} · ${apartment.beds}` },
    { icon: Bath, label: "Bathrooms", value: `${apartment.bathrooms} ${pluralize(apartment.bathrooms, "bathroom")}` },
    {
      icon: Maximize,
      label: "Apartment size",
      value: apartment.floorAreaSqm ? `${apartment.floorAreaSqm} m²` : "Size to be confirmed",
    },
  ];

  return (
    <>
      <PageHero
        compact
        eyebrow={apartment.tagline || "Self-contained apartment"}
        title={apartment.name}
        description={apartment.summary}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Accommodation", href: "/accommodation" },
          { label: apartment.name },
        ]}
      />

      <section className="py-12 sm:py-16">
        <Container>
          {apartment.isPlaceholder && (
            <div className="mb-8 flex flex-col gap-3 border border-sand-deep bg-linen px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-brass-deep" aria-hidden="true" />
                <p className="text-[13px] leading-relaxed text-stone">
                  <strong className="text-charcoal">Sample listing:</strong> Layout, bed
                  configuration and photography on this page are placeholders awaiting confirmation
                  from T &amp; M Apartments.
                </p>
              </div>
              <PlaceholderBadge label="Details to be confirmed" className="self-start shrink-0" />
            </div>
          )}

          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <PhotoGallery images={apartment.images} apartmentName={apartment.name} />

              {/* Key specifications */}
              <dl className="mt-10 grid grid-cols-2 border-l border-t border-sand bg-white sm:grid-cols-4">
                {specs.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="border-b border-r border-sand p-5 sm:p-6">
                    <dt className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.16em] text-stone">
                      <Icon className="h-4 w-4 text-brass-deep" aria-hidden="true" />
                      {label}
                    </dt>
                    <dd className="mt-2.5 text-[14px] font-semibold leading-snug text-charcoal">{value}</dd>
                  </div>
                ))}
              </dl>

              {/* Description */}
              <div className="mt-12">
                <p className="eyebrow text-brass-deep">The space</p>
                <h2 className="mt-2.5 font-serif text-[2.25rem] leading-tight font-medium text-charcoal">About this apartment</h2>
                <div className="mt-4 space-y-4 text-[15.5px] leading-[1.8] text-stone">
                  {paragraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </div>

              {/* Features & ideal for */}
              {(apartment.features.length > 0 || apartment.idealFor.length > 0) && (
                <div className="mt-10 grid gap-10 border border-sand bg-linen/45 p-6 sm:grid-cols-2 sm:p-8">
                  {apartment.features.length > 0 && (
                    <div>
                      <h2 className="font-serif text-[1.8rem] font-medium text-charcoal">Apartment features</h2>
                      <ul className="mt-4 space-y-3">
                        {apartment.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-2.5 text-[14.5px] text-charcoal/85">
                            <Check className="mt-1 h-4 w-4 shrink-0 text-brass-deep" aria-hidden="true" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {apartment.idealFor.length > 0 && (
                    <div>
                      <h2 className="font-serif text-[1.8rem] font-medium text-charcoal">Well suited to</h2>
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {apartment.idealFor.map((item) => (
                          <li
                            key={item}
                            className="border border-sand-deep/70 bg-ivory px-3.5 py-1.5 text-[12.5px] font-semibold text-charcoal"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                      <p className="mt-5 text-[13px] leading-relaxed text-stone">
                        Not sure this is the right fit? Share who is travelling and we will recommend
                        the most comfortable layout for your group.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Amenities */}
              {amenities.length > 0 && (
                <div className="mt-12 border-t border-sand pt-10">
                  <h2 className="font-serif text-[2rem] font-medium text-charcoal">Available amenities</h2>
                  <ul className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2">
                    {amenities.map(({ key, label, icon: Icon }) => (
                      <li key={key} className="flex items-center gap-3 text-[14.5px] font-medium text-charcoal/90">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linen text-brass-deep ring-1 ring-sand">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        {label}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Inline mobile/tablet CTA */}
              <div className="mt-12 border border-sand bg-forest p-7 text-ivory lg:hidden">
                <PriceDisplay nightlyRate={apartment.nightlyRate} currency={apartment.currency} light />
                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <ButtonLink href={enquiryHref} variant="light" className="flex-1">
                    Enquire for This Apartment
                  </ButtonLink>
                  <WhatsAppButton
                    number={settings.whatsapp}
                    context={{ type: "reservation", apartmentName: apartment.name }}
                    variant="outline-light"
                    className="flex-1"
                    label="WhatsApp Enquiry"
                    fallbackHref={`${enquiryHref}&preferredContact=whatsapp`}
                  />
                </div>
              </div>
            </div>

            {/* Sticky enquiry sidebar */}
            <aside className="hidden lg:col-span-4 lg:block" aria-label={`Enquire about ${apartment.name}`}>
              <div className="brass-top-edge sticky top-[100px] border border-sand bg-white p-7 shadow-lift">
                <p className="eyebrow text-brass-deep">Plan your stay</p>
                <div className="mt-3">
                  <PriceDisplay
                    nightlyRate={apartment.nightlyRate}
                    currency={apartment.currency}
                    size="lg"
                  />
                </div>

                <div className="mt-6 space-y-3 border-y border-sand py-5 text-[13.5px]">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-stone">
                      <Clock className="h-4 w-4 text-brass-deep" /> Check-in
                    </span>
                    <span className={cn("font-semibold", settings.checkInTime ? "text-charcoal" : "text-stone italic font-normal")}>
                      {settings.checkInTime || PLACEHOLDER_LABELS.checkInOut}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-stone">
                      <Clock className="h-4 w-4 text-brass-deep" /> Check-out
                    </span>
                    <span className={cn("font-semibold", settings.checkOutTime ? "text-charcoal" : "text-stone italic font-normal")}>
                      {settings.checkOutTime || PLACEHOLDER_LABELS.checkInOut}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-stone">
                      <Users className="h-4 w-4 text-brass-deep" /> Max occupancy
                    </span>
                    <span className="font-semibold text-charcoal">{apartment.maxGuests} guests</span>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <ButtonLink href={enquiryHref} size="lg" className="w-full" withArrow>
                    Enquire / Check Dates
                  </ButtonLink>
                  <WhatsAppButton
                    number={settings.whatsapp}
                    context={{ type: "apartment_info", apartmentName: apartment.name }}
                    label={`Ask about this apartment`}
                    size="md"
                    className="w-full"
                    fallbackHref={`${enquiryHref}&preferredContact=whatsapp`}
                  />
                </div>

                <p className="mt-5 flex items-start gap-2 text-[12px] leading-relaxed text-stone">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" />
                  No payment is taken online. We verify availability first and confirm all details
                  with you directly.
                </p>

                <div className="mt-6 border border-sand bg-linen/55 p-5">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-brass-deep">
                    What happens next
                  </p>
                  <ol className="mt-3 space-y-3">
                    {[
                      "We check live availability for your dates",
                      "You receive a clear, tailored quote",
                      "You decide and confirm directly with us",
                    ].map((step, idx) => (
                      <li key={step} className="flex items-start gap-2.5 text-[12.5px] leading-snug text-charcoal/85">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-brass/40 bg-ivory font-serif text-[12px] font-semibold text-brass-deep">
                          {idx + 1}
                        </span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </section>

      {others.length > 0 && (
        <section aria-labelledby="other-apartments" className="border-t border-sand bg-linen/50 py-16 sm:py-24">
          <Container>
            <SectionHeading
              eyebrow="Also consider"
              title="Explore other apartment layouts."
              action={{ href: "/accommodation", label: "All accommodation" }}
            />
            <div className="mt-10 grid gap-8 md:grid-cols-2">
              {others.map((apt) => (
                <ApartmentCard key={apt.id} apartment={apt} />
              ))}
            </div>
          </Container>
        </section>
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
