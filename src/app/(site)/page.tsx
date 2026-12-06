import Image from "next/image";
import {
  ArrowUpRight,
  CalendarCheck,
  Home,
  KeyRound,
  MapPin,
  MessageSquareText,
  UtensilsCrossed,
} from "lucide-react";
import { AMENITY_CATALOG } from "@/config/amenities";
import { getRepository } from "@/lib/db";
import { buildPageMetadata } from "@/lib/seo";
import { getSiteSettings } from "@/lib/site-content";
import { ApartmentCard } from "@/components/accommodation/apartment-card";
import { MapPanel } from "@/components/contact/map-panel";
import { Hero } from "@/components/home/hero";
import { QuickEnquiryBar } from "@/components/home/quick-enquiry-bar";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";

export const metadata = buildPageMetadata({
  title: "Self-Contained Apartment Accommodation",
  description:
    "Discover T & M Apartments — spacious, self-contained apartment stays for business trips, family visits and extended stays. Enquire directly for availability and a tailored quote.",
  path: "/",
});

const FEATURED_AMENITY_KEYS = [
  "wifi",
  "full-kitchen",
  "air-conditioning",
  "secure-parking",
  "secure-access",
  "workspace",
  "housekeeping",
  "laundry",
];

const WHY_CHOOSE = [
  {
    icon: Home,
    title: "Room to live, not just sleep",
    body: "Separate living and sleeping spaces give you room to work, share a meal and properly switch off — rather than living out of a suitcase.",
  },
  {
    icon: UtensilsCrossed,
    title: "Equipped for everyday routines",
    body: "Self-catering kitchens and practical in-apartment amenities let you keep your own schedule, whether staying a few nights or several weeks.",
  },
  {
    icon: MessageSquareText,
    title: "Straight answers from the host",
    body: "Speak directly with our team about bed setups, arrival times, longer-stay rates and anything else that matters before you commit.",
  },
  {
    icon: KeyRound,
    title: "Flexible for short & longer stays",
    body: "From quick business trips to family visits and relocations, we tailor each quote to your dates, group size and length of stay.",
  },
];

const STAY_STEPS = [
  {
    step: "01",
    title: "Share your dates",
    body: "Tell us your preferred apartment, check-in and check-out dates, and how many guests are travelling.",
  },
  {
    step: "02",
    title: "We verify availability",
    body: "Our team personally checks the calendar and replies via WhatsApp, phone or email with a clear, tailored quote.",
  },
  {
    step: "03",
    title: "Confirm directly",
    body: "Once you are happy with the details, we confirm your reservation directly and share arrival and check-in instructions.",
  },
  {
    step: "04",
    title: "Settle in comfortably",
    body: "Arrive to a prepared, self-contained space with a direct point of contact should you need anything during your stay.",
  },
];

export default async function HomePage() {
  const settings = await getSiteSettings();
  const repo = await getRepository();
  const apartments = await repo.listApartments();
  const featured = apartments.filter((a) => a.isFeatured);
  const displayedApartments = (featured.length > 0 ? featured : apartments).slice(0, 4);

  const enquiryOptions = apartments.map((a) => ({
    id: a.id,
    slug: a.slug,
    name: a.name,
    maxGuests: a.maxGuests,
  }));

  const featuredAmenities = FEATURED_AMENITY_KEYS.map((key) =>
    AMENITY_CATALOG.find((a) => a.key === key),
  ).filter((a): a is (typeof AMENITY_CATALOG)[number] => Boolean(a));

  return (
    <>
      <Hero settings={settings} />

      <Container className="relative z-20 -mt-20 lg:-mt-24">
        <QuickEnquiryBar apartments={enquiryOptions} />
      </Container>

      {/* Introduction — editorial split */}
      <section aria-labelledby="intro-heading" className="py-20 sm:py-28">
        <Container>
          <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-5">
              <p className="eyebrow flex items-center gap-3 text-brass-deep">
                <span className="inline-block h-px w-6 bg-brass/60" aria-hidden="true" />
                Welcome to T &amp; M
              </p>
              <h2
                id="intro-heading"
                className="mt-4 font-serif text-[2.3rem] leading-[1.1] font-medium tracking-[-0.015em] text-charcoal sm:text-[2.9rem]"
              >
                The privacy of your own apartment. The ease of a well-hosted stay.
              </h2>
              <p className="mt-6 text-[15.5px] leading-relaxed text-stone">{settings.aboutIntro}</p>
              <p className="mt-4 text-[15.5px] leading-relaxed text-stone">
                Whether you are in town for work, visiting family, or between homes, our apartments
                are set up to feel calm, practical and genuinely easy to live in — backed by direct
                communication whenever you need it.
              </p>
              <div className="mt-8">
                <TextLink href="/about">More about T &amp; M Apartments</TextLink>
              </div>

              <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-sand pt-8">
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-stone">Stay length</dt>
                  <dd className="mt-1 font-serif text-xl font-semibold text-charcoal">Short &amp; extended</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-stone">Booking</dt>
                  <dd className="mt-1 font-serif text-xl font-semibold text-charcoal">Direct enquiry</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-stone">Living</dt>
                  <dd className="mt-1 font-serif text-xl font-semibold text-charcoal">Self-contained</dd>
                </div>
              </dl>
            </Reveal>

            <div className="lg:col-span-7">
              <Reveal className="relative grid grid-cols-12 gap-4">
                <div className="relative col-span-8 aspect-[4/5] overflow-hidden bg-linen">
                  <Image
                    src="/images/placeholders/one-bedroom-suite.jpg"
                    alt="Placeholder photo of a calm apartment bedroom with crisp white bedding and warm bedside sconces"
                    fill
                    sizes="(max-width: 1024px) 66vw, 460px"
                    className="object-cover"
                  />
                </div>
                <div className="col-span-4 flex flex-col justify-end gap-4 pb-10">
                  <div className="relative aspect-[3/4] overflow-hidden bg-linen">
                    <Image
                      src="/images/placeholders/workspace-nook.jpg"
                      alt="Placeholder photo of a walnut desk and upholstered chair arranged for remote work"
                      fill
                      sizes="(max-width: 1024px) 33vw, 230px"
                      className="object-cover"
                    />
                  </div>
                  <p className="text-[11.5px] leading-snug text-stone">
                    Thoughtful spaces for rest, work and unhurried mornings.
                    {settings.previewMode && (
                      <span className="mt-1 block text-[10.5px] italic text-brass-deep">Placeholder imagery</span>
                    )}
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </section>

      {/* Featured Accommodation */}
      <section aria-labelledby="featured-heading" className="border-y border-sand bg-linen/60 py-20 sm:py-28">
        <Container>
          <SectionHeading
            eyebrow="Accommodation"
            title="Find the space that fits your trip."
            description="Self-contained layouts designed for solo travellers, couples, families and colleagues — with clear guidance from our team before you book."
            action={{ href: "/accommodation", label: "View all apartments" }}
          />
          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:gap-10">
            {displayedApartments.map((apartment, idx) => (
              <Reveal key={apartment.id} delayMs={idx * 90}>
                <ApartmentCard apartment={apartment} />
              </Reveal>
            ))}
          </div>
          {displayedApartments.length === 0 && (
            <div className="mt-10 border border-sand bg-ivory p-10 text-center text-stone">
              Our apartment listings are being updated. Please send an enquiry with your dates and
              group size and we will recommend the best available option.
            </div>
          )}
        </Container>
      </section>

      {/* Amenities & Facilities */}
      <section aria-labelledby="amenities-heading" className="py-20 sm:py-28">
        <Container>
          <SectionHeading
            eyebrow="Amenities & Facilities"
            title="Everyday comforts, thoughtfully covered."
            description="Practical details that make both a two-night stopover and a month-long stay feel effortless."
            align="center"
          />
          <div className="mt-14 grid grid-cols-1 border-t border-l border-sand sm:grid-cols-2 lg:grid-cols-4">
            {featuredAmenities.map(({ key, label, description, icon: Icon }) => (
              <div
                key={key}
                className="group border-b border-r border-sand p-7 transition-colors hover:bg-linen/50"
              >
                <Icon className="h-6 w-6 text-brass-deep transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden="true" />
                <h3 className="mt-5 font-serif text-[1.45rem] font-semibold leading-snug text-charcoal">{label}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-stone">{description}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 text-center text-[12.5px] text-stone">
            Inclusions vary by apartment layout — let us know your must-haves when you enquire and we
            will match you accordingly.
          </p>
        </Container>
      </section>

      {/* Why Choose T & M — deep forest feature band */}
      <section aria-labelledby="why-heading" className="bg-forest py-20 text-ivory sm:py-28">
        <Container>
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <Reveal className="lg:sticky lg:top-28">
                <p className="eyebrow flex items-center gap-3 text-brass-light">
                  <span className="inline-block h-px w-6 bg-brass-light/70" aria-hidden="true" />
                  Why choose T &amp; M
                </p>
                <h2
                  id="why-heading"
                  className="mt-4 font-serif text-[2.3rem] leading-[1.1] font-medium sm:text-[2.9rem]"
                >
                  More than a place to sleep between plans.
                </h2>
                <p className="mt-5 text-[15.5px] leading-relaxed text-ivory/75">
                  We focus on the fundamentals that matter when you are away from home: space,
                  cleanliness, practical amenities and clear, responsive communication.
                </p>
                <div className="relative mt-9 hidden aspect-[4/3] overflow-hidden lg:block">
                  <Image
                    src="/images/placeholders/kitchen-dining.jpg"
                    alt="Placeholder photo of an equipped apartment kitchen with stone counters and tableware"
                    fill
                    sizes="440px"
                    className="object-cover"
                  />
                </div>
              </Reveal>
            </div>
            <div className="lg:col-span-7">
              <div className="divide-y divide-white/12 border-y border-white/12">
                {WHY_CHOOSE.map(({ icon: Icon, title, body }, idx) => (
                  <Reveal key={title} delayMs={idx * 70} className="grid gap-4 py-8 sm:grid-cols-[48px_1fr] sm:gap-6">
                    <div className="flex h-12 w-12 items-center justify-center border border-brass-light/30 text-brass-light">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-serif text-[1.7rem] font-medium leading-snug text-white">{title}</h3>
                      <p className="mt-2 max-w-xl text-[14.5px] leading-relaxed text-ivory/75">{body}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Guest Experience — honest step-by-step journey (no fabricated testimonials) */}
      <section aria-labelledby="experience-heading" className="py-20 sm:py-28">
        <Container>
          <SectionHeading
            eyebrow="The Guest Experience"
            title="From first question to check-in, kept simple."
            description="No automated booking traps or unclear totals. Every stay starts with a conversation so you know exactly what to expect before confirming."
          />
          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STAY_STEPS.map((item, idx) => (
              <li key={item.step} className="relative border border-sand bg-white p-7">
                <div className="flex items-center justify-between">
                  <span className="font-serif text-4xl font-medium text-brass/70">{item.step}</span>
                  {idx < STAY_STEPS.length - 1 && (
                    <ArrowUpRight className="hidden h-4 w-4 text-sand-deep lg:block" aria-hidden="true" />
                  )}
                </div>
                <h3 className="mt-6 font-serif text-[1.55rem] font-semibold leading-snug text-charcoal">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[14px] leading-relaxed text-stone">{item.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-col items-start justify-between gap-5 border border-sand bg-linen/60 p-6 sm:flex-row sm:items-center sm:p-7">
            <div className="flex items-start gap-4">
              <CalendarCheck className="mt-1 h-5 w-5 shrink-0 text-brass-deep" aria-hidden="true" />
              <div>
                <h3 className="font-serif text-xl font-semibold text-charcoal">
                  Have a specific requirement before you decide?
                </h3>
                <p className="mt-1 text-sm text-stone">
                  Ask about bed configurations, workspace setup, longer-stay arrangements or nearby essentials.
                </p>
              </div>
            </div>
            <WhatsAppButton
              number={settings.whatsapp}
              context={{ type: "general" }}
              label="Ask a Question"
              variant="secondary"
              className="shrink-0"
            />
          </div>
        </Container>
      </section>

      {/* Location */}
      <section aria-labelledby="location-heading" className="border-t border-sand bg-linen/50 py-20 sm:py-28">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <p className="eyebrow flex items-center gap-3 text-brass-deep">
                <span className="inline-block h-px w-6 bg-brass/60" aria-hidden="true" />
                Location &amp; Arrival
              </p>
              <h2
                id="location-heading"
                className="mt-4 font-serif text-[2.3rem] leading-[1.1] font-medium text-charcoal sm:text-[2.75rem]"
              >
                A practical base, with clear arrival guidance.
              </h2>
              <p className="mt-5 text-[15.5px] leading-relaxed text-stone">
                Tell us how you are travelling — by car, taxi or airport transfer — and we will share
                straightforward directions, parking information and check-in coordination ahead of
                your arrival.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-charcoal/85">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brass-deep" />
                  Exact address and map pin shared directly on enquiry &amp; confirmation.
                </li>
                <li className="flex items-start gap-2.5">
                  <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-brass-deep" />
                  Arrival window coordinated around your travel schedule.
                </li>
              </ul>
              <div className="mt-8">
                <ButtonLink href="/contact" variant="secondary" withArrow>
                  Contact &amp; Location Details
                </ButtonLink>
              </div>
            </Reveal>
            <Reveal className="lg:col-span-7" delayMs={100}>
              <MapPanel settings={settings} />
            </Reveal>
          </div>
        </Container>
      </section>
    </>
  );
}
