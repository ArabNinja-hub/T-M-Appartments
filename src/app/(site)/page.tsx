import Image from "next/image";
import {
  ArrowUpRight,
  CalendarCheck,
  CalendarRange,
  Home,
  KeyRound,
  MapPin,
  MessageSquareText,
  MessagesSquare,
  Sparkles,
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
import { PlaceholderBadge } from "@/components/ui/placeholder-badge";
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

      <Container className="relative z-20 -mt-24 sm:-mt-28 lg:-mt-24">
        <QuickEnquiryBar apartments={enquiryOptions} />
      </Container>

      {/* Introduction — editorial split with framed imagery */}
      <section aria-labelledby="intro-heading" className="py-20 sm:py-28 lg:py-32">
        <Container>
          <div className="grid items-center gap-16 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-5">
              <p className="eyebrow flex items-center gap-3 text-brass-deep">
                <span className="inline-block h-px w-7 bg-brass/70" aria-hidden="true" />
                Welcome to T &amp; M
              </p>
              <h2
                id="intro-heading"
                className="mt-4 font-serif text-[2.45rem] leading-[1.05] font-medium tracking-[-0.02em] text-charcoal sm:text-[3.15rem]"
              >
                The privacy of your own apartment.{" "}
                <em className="text-brass-deep">The ease of a well-hosted stay.</em>
              </h2>
              <p className="mt-6 text-[15.5px] leading-[1.8] text-stone">{settings.aboutIntro}</p>
              <p className="mt-4 text-[15.5px] leading-[1.8] text-stone">
                Whether you are in town for work, visiting family, or between homes, our apartments
                are set up to feel calm, practical and genuinely easy to live in — backed by direct
                communication whenever you need it.
              </p>
              <div className="mt-8">
                <TextLink href="/about">More about T &amp; M Apartments</TextLink>
              </div>

              <dl className="mt-10 grid grid-cols-3 divide-x divide-sand border-y border-sand py-6">
                <div className="pr-3">
                  <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-stone">
                    <CalendarRange className="h-3.5 w-3.5 text-brass-deep" aria-hidden="true" />
                    Stay length
                  </dt>
                  <dd className="mt-2 font-serif text-lg font-semibold leading-tight text-charcoal sm:text-xl">
                    Short &amp; extended
                  </dd>
                </div>
                <div className="px-3 sm:px-4">
                  <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-stone">
                    <MessagesSquare className="h-3.5 w-3.5 text-brass-deep" aria-hidden="true" />
                    Booking
                  </dt>
                  <dd className="mt-2 font-serif text-lg font-semibold leading-tight text-charcoal sm:text-xl">
                    Direct enquiry
                  </dd>
                </div>
                <div className="pl-3 sm:pl-4">
                  <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-stone">
                    <KeyRound className="h-3.5 w-3.5 text-brass-deep" aria-hidden="true" />
                    Living
                  </dt>
                  <dd className="mt-2 font-serif text-lg font-semibold leading-tight text-charcoal sm:text-xl">
                    Self-contained
                  </dd>
                </div>
              </dl>
            </Reveal>

            <div className="lg:col-span-7">
              <Reveal className="relative pl-3 pt-3 sm:pl-5 sm:pt-5" delayMs={80}>
                {/* Offset brass architectural keyline */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-0 h-2/3 w-2/3 border-l border-t border-brass/45"
                />
                <div className="relative grid grid-cols-12 gap-4 sm:gap-5">
                  <div className="relative col-span-8 aspect-[4/5] overflow-hidden bg-linen shadow-soft">
                    <Image
                      src="/images/placeholders/one-bedroom-suite.jpg"
                      alt="Placeholder photo of a calm apartment bedroom with crisp white bedding and warm bedside sconces"
                      fill
                      sizes="(max-width: 1024px) 66vw, 460px"
                      className="object-cover"
                    />
                  </div>
                  <div className="col-span-4 flex flex-col justify-end gap-4 pb-12 sm:pb-16">
                    <div className="relative aspect-[3/4] overflow-hidden bg-linen shadow-soft">
                      <Image
                        src="/images/placeholders/workspace-nook.jpg"
                        alt="Placeholder photo of a walnut desk and upholstered chair arranged for remote work"
                        fill
                        sizes="(max-width: 1024px) 33vw, 230px"
                        className="object-cover"
                      />
                    </div>
                    {settings.previewMode && (
                      <p className="text-[10.5px] italic leading-snug text-brass-deep">
                        Placeholder imagery
                      </p>
                    )}
                  </div>
                </div>
                {/* Floating editorial caption */}
                <div className="relative -mt-10 ml-4 max-w-[280px] border border-sand bg-ivory p-5 shadow-soft sm:absolute sm:bottom-6 sm:left-0 sm:mt-0 sm:ml-0 sm:-translate-x-2">
                  <Sparkles className="h-4 w-4 text-brass-deep" aria-hidden="true" />
                  <p className="mt-2 font-serif text-[1.35rem] font-semibold leading-snug text-charcoal">
                    Thoughtful space for rest, work &amp; unhurried mornings.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </section>

      {/* Featured Accommodation */}
      <section aria-labelledby="featured-heading" className="border-y border-sand bg-linen/55 py-20 sm:py-28">
        <Container>
          <SectionHeading
            eyebrow="Accommodation"
            title={
              <>
                Find the space that <em className="text-brass-deep">fits your trip.</em>
              </>
            }
            description="Self-contained layouts designed for solo travellers, couples, families and colleagues — with clear guidance from our team before you book."
            action={{ href: "/accommodation", label: "View all apartments" }}
          />
          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:gap-10">
            {displayedApartments.map((apartment, idx) => (
              <Reveal key={apartment.id} delayMs={idx * 90} className="h-full">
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
            title={
              <>
                Everyday comforts, <em className="text-brass-deep">thoughtfully covered.</em>
              </>
            }
            description="Practical details that make both a two-night stopover and a month-long stay feel effortless."
            align="center"
          />
          <div className="mt-14 grid grid-cols-1 border-t border-l border-sand bg-white/40 sm:grid-cols-2 lg:grid-cols-4">
            {featuredAmenities.map(({ key, label, description, icon: Icon }) => (
              <div
                key={key}
                className="group border-b border-r border-sand bg-ivory p-7 transition-all duration-300 hover:bg-white hover:shadow-soft sm:p-8"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-linen text-brass-deep ring-1 ring-sand transition-colors duration-300 group-hover:bg-brass-deep group-hover:text-ivory group-hover:ring-brass-deep">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-6 font-serif text-[1.55rem] font-semibold leading-snug text-charcoal">{label}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-stone">{description}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-col items-center justify-between gap-3 border border-sand bg-linen/50 px-6 py-4 text-center sm:flex-row sm:text-left">
            <p className="text-[13px] text-stone">
              Inclusions vary by apartment layout — tell us your must-haves and we will match you accordingly.
            </p>
            <TextLink href="/enquire" className="shrink-0">
              Tell us what you need
            </TextLink>
          </div>
        </Container>
      </section>

      {/* Why Choose T & M — deep forest feature band */}
      <section aria-labelledby="why-heading" className="relative overflow-hidden bg-forest py-20 text-ivory sm:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-brass-light/40 to-transparent"
        />
        <Container>
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <Reveal className="lg:sticky lg:top-28">
                <p className="eyebrow flex items-center gap-3 text-brass-light">
                  <span className="inline-block h-px w-7 bg-brass-light/80" aria-hidden="true" />
                  Why choose T &amp; M
                </p>
                <h2
                  id="why-heading"
                  className="mt-4 font-serif text-[2.45rem] leading-[1.05] font-medium tracking-[-0.02em] sm:text-[3.15rem]"
                >
                  More than a place to sleep{" "}
                  <em className="text-brass-light">between plans.</em>
                </h2>
                <p className="mt-5 text-[15.5px] leading-[1.8] text-ivory/75">
                  We focus on the fundamentals that matter when you are away from home: space,
                  cleanliness, practical amenities and clear, responsive communication.
                </p>

                <div className="relative mt-9 lg:mt-10">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-3 -right-3 h-full w-full border-b border-r border-brass-light/35"
                  />
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src="/images/placeholders/kitchen-dining.jpg"
                      alt="Placeholder photo of an equipped apartment kitchen with stone counters and tableware"
                      fill
                      sizes="440px"
                      className="object-cover"
                    />
                    {settings.previewMode && (
                      <div className="absolute bottom-3 left-3">
                        <PlaceholderBadge dark label="Placeholder photography" />
                      </div>
                    )}
                  </div>
                  <p className="mt-5 font-serif text-xl leading-snug text-ivory/85">
                    Settle in at your own pace, with everyday essentials within reach.
                  </p>
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-7">
              <div className="divide-y divide-white/12 border-t border-white/12">
                {WHY_CHOOSE.map(({ icon: Icon, title, body }, idx) => (
                  <Reveal
                    key={title}
                    delayMs={idx * 70}
                    className="grid gap-4 py-8 sm:grid-cols-[44px_52px_1fr] sm:gap-5"
                  >
                    <span className="hidden font-serif text-2xl italic text-brass-light/70 sm:block">
                      0{idx + 1}
                    </span>
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-brass-light/30 bg-white/[0.03] text-brass-light">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-serif text-[1.85rem] font-medium leading-snug text-white">{title}</h3>
                      <p className="mt-2.5 max-w-xl text-[14.5px] leading-[1.75] text-ivory/75">{body}</p>
                    </div>
                  </Reveal>
                ))}
              </div>

              <div className="mt-2 flex flex-col gap-5 border-t border-white/12 pt-8 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-serif text-2xl font-medium text-white">
                  Ready to plan a comfortable stay?
                </p>
                <div className="flex flex-wrap items-center gap-5">
                  <ButtonLink href="/enquire" variant="light" withArrow>
                    Check Dates &amp; Enquire
                  </ButtonLink>
                  <TextLink href="/accommodation" light>
                    View apartments
                  </TextLink>
                </div>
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
            title={
              <>
                From first question to check-in, <em className="text-brass-deep">kept simple.</em>
              </>
            }
            description="No automated booking traps or unclear totals. Every stay starts with a conversation so you know exactly what to expect before confirming."
          />
          <ol className="relative mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STAY_STEPS.map((item, idx) => (
              <li
                key={item.step}
                className="group relative flex flex-col border border-sand border-t-2 border-t-brass/60 bg-white p-7 transition-all duration-300 hover:border-t-brass-deep hover:shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-[2.75rem] leading-none font-medium text-brass/75 transition-colors group-hover:text-brass-deep">
                    {item.step}
                  </span>
                  {idx < STAY_STEPS.length - 1 && (
                    <ArrowUpRight className="hidden h-4 w-4 text-sand-deep lg:block" aria-hidden="true" />
                  )}
                </div>
                <h3 className="mt-6 font-serif text-[1.6rem] font-semibold leading-snug text-charcoal">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[14px] leading-relaxed text-stone">{item.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-col items-start justify-between gap-5 border border-sand border-l-2 border-l-brass bg-linen/55 p-6 sm:flex-row sm:items-center sm:p-7">
            <div className="flex items-start gap-4">
              <CalendarCheck className="mt-1 h-5 w-5 shrink-0 text-brass-deep" aria-hidden="true" />
              <div>
                <h3 className="font-serif text-[1.45rem] font-semibold leading-snug text-charcoal">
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
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-5">
              <p className="eyebrow flex items-center gap-3 text-brass-deep">
                <span className="inline-block h-px w-7 bg-brass/70" aria-hidden="true" />
                Location &amp; Arrival
              </p>
              <h2
                id="location-heading"
                className="mt-4 font-serif text-[2.45rem] leading-[1.05] font-medium tracking-[-0.02em] text-charcoal sm:text-[3.05rem]"
              >
                A practical base, with{" "}
                <em className="text-brass-deep">clear arrival guidance.</em>
              </h2>
              <p className="mt-5 text-[15.5px] leading-[1.8] text-stone">
                Tell us how you are travelling — by car, taxi or airport transfer — and we will share
                straightforward directions, parking information and check-in coordination ahead of
                your arrival.
              </p>
              <ul className="mt-7 space-y-4">
                <li className="flex items-start gap-3.5 border border-sand bg-ivory p-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linen text-brass-deep">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[14px] font-semibold text-charcoal">Clear directions before you travel</p>
                    <p className="mt-0.5 text-[13px] text-stone">
                      Exact address and map pin shared directly on enquiry &amp; confirmation.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3.5 border border-sand bg-ivory p-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linen text-brass-deep">
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[14px] font-semibold text-charcoal">Coordinated check-in</p>
                    <p className="mt-0.5 text-[13px] text-stone">
                      Arrival window arranged around your travel schedule.
                    </p>
                  </div>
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
