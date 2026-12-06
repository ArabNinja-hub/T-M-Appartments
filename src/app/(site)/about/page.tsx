import Image from "next/image";
import { BriefcaseBusiness, HeartHandshake, Home, Users } from "lucide-react";
import { getRepository } from "@/lib/db";
import { buildPageMetadata } from "@/lib/seo";
import { getSiteSettings } from "@/lib/site-content";
import { ApartmentCard } from "@/components/accommodation/apartment-card";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata = buildPageMetadata({
  title: "About Us",
  description:
    "Learn about T & M Apartments — self-contained accommodation designed for guests who value privacy, practical amenities and direct, personal hosting.",
  path: "/about",
  image: "/images/placeholders/exterior-courtyard.jpg",
});

const SUITABLE_FOR = [
  {
    icon: BriefcaseBusiness,
    title: "Business & project travel",
    body: "A quiet place to prepare for the day, reliable Wi-Fi for calls, a proper desk setup and a kitchen for unhurried evenings after meetings.",
  },
  {
    icon: Users,
    title: "Families & visiting relatives",
    body: "Separate bedrooms and shared living space make travelling together more comfortable — with room for children, meals and downtime.",
  },
  {
    icon: Home,
    title: "Relocations & extended stays",
    body: "When you need more than a hotel room for a few weeks, self-catering facilities and laundry options help daily life carry on smoothly.",
  },
  {
    icon: HeartHandshake,
    title: "Guests who value direct hosting",
    body: "No call centres or generic responses. You communicate directly with our team before, during and at the end of your stay.",
  },
];

export default async function AboutPage() {
  const [settings, repo] = await Promise.all([getSiteSettings(), getRepository()]);
  const apartments = (await repo.listApartments()).slice(0, 2);

  return (
    <>
      <PageHero
        eyebrow="About T & M Apartments"
        title="Hospitality built around space, privacy and care."
        description="We offer self-contained apartment accommodation for travellers who want the independence of a home with the reassurance of a responsive host."
        image="/images/placeholders/exterior-courtyard.jpg"
        imageAlt="Contemporary low-rise apartment building and landscaped courtyard at dusk"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
      />

      {/* Our approach */}
      <section aria-labelledby="approach-heading" className="py-20 sm:py-28">
        <Container>
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-6">
              <p className="eyebrow flex items-center gap-3 text-brass-deep">
                <span className="inline-block h-px w-7 bg-brass/70" aria-hidden="true" />
                Our approach
              </p>
              <h2
                id="approach-heading"
                className="mt-4 font-serif text-[2.4rem] leading-[1.06] font-medium tracking-[-0.02em] text-charcoal sm:text-[3rem]"
              >
                A comfortable base for{" "}
                <em className="text-brass-deep">whatever brings you to town.</em>
              </h2>
              <p className="mt-6 text-[15.5px] leading-relaxed text-stone">{settings.aboutIntro}</p>
              <p className="mt-4 text-[15.5px] leading-relaxed text-stone">
                A good apartment stay comes down to details that quietly work: a restful bed, a
                clean and functional bathroom, a kitchen you can actually cook in, somewhere
                comfortable to sit, and a host who answers clearly when you have a question.
              </p>
              <p className="mt-4 text-[15.5px] leading-relaxed text-stone">
                Because every trip is different, we handle bookings through a personal enquiry
                process. That lets us confirm the right layout for your group, discuss arrival
                logistics, and tailor longer-stay quotes before anything is finalised.
              </p>
              <div className="mt-8">
                <TextLink href="/contact">Speak with our team</TextLink>
              </div>
            </Reveal>

            <Reveal className="lg:col-span-6" delayMs={100}>
              <div className="relative pr-3 pt-3 sm:pr-4 sm:pt-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-auto right-0 top-0 h-2/3 w-2/3 border-r border-t border-brass/45"
                />
                <div className="relative aspect-[4/3] overflow-hidden bg-linen shadow-soft">
                  <Image
                    src="/images/placeholders/two-bedroom-living.jpg"
                    alt="Placeholder photo of a spacious apartment lounge and dining area opening onto greenery"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="relative aspect-[4/3] overflow-hidden bg-linen">
                  <Image
                    src="/images/placeholders/bathroom-rain-shower.jpg"
                    alt="Placeholder photo of a clean walk-in rain shower bathroom with oak vanity"
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-col justify-center border border-sand bg-linen/60 p-6">
                  <p className="font-serif text-2xl font-semibold leading-snug text-charcoal">
                    Independence, with support on hand.
                  </p>
                  <p className="mt-2 text-[13px] leading-relaxed text-stone">
                    Your own front door, your own schedule — and a direct contact when you need us.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Who it's suited to */}
      <section aria-labelledby="suitable-heading" className="border-y border-sand bg-linen/60 py-20 sm:py-28">
        <Container>
          <SectionHeading
            eyebrow="Why stay with us"
            title="Designed for real trips, not just overnight stops."
            align="center"
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SUITABLE_FOR.map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="group border border-sand bg-ivory p-7 transition-all duration-300 hover:-translate-y-0.5 hover:border-brass/50 hover:bg-white hover:shadow-soft"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brass-deep ring-1 ring-sand transition-colors group-hover:bg-brass-deep group-hover:text-ivory group-hover:ring-brass-deep">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-6 font-serif text-[1.55rem] font-semibold leading-snug text-charcoal">{title}</h3>
                <p className="mt-3 text-[14px] leading-relaxed text-stone">{body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Accommodation preview */}
      {apartments.length > 0 && (
        <section aria-labelledby="about-apartments" className="py-20 sm:py-28">
          <Container>
            <SectionHeading
              eyebrow="Our accommodation"
              title="Choose the layout that suits your stay."
              action={{ href: "/accommodation", label: "Compare all apartments" }}
            />
            <div className="mt-12 grid gap-8 md:grid-cols-2">
              {apartments.map((apt) => (
                <ApartmentCard key={apt.id} apartment={apt} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Pre-launch transparency note (only visible while placeholders are active) */}
      {settings.previewMode && (
        <section id="placeholders" aria-labelledby="placeholder-note" className="pb-20">
          <Container>
            <div className="border border-sand-deep bg-linen p-7 sm:p-9">
              <p className="eyebrow text-brass-deep">A note on this preview</p>
              <h2 id="placeholder-note" className="mt-2 font-serif text-2xl font-medium text-charcoal">
                Real property details are being finalised.
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-stone">
                Photography marked as placeholder, sample apartment layouts, exact location details
                and confirmed nightly rates will be updated with verified information from T &amp; M
                Apartments prior to public launch. No displayed review scores, rates or contact
                details have been fabricated.
              </p>
            </div>
          </Container>
        </section>
      )}

      {/* CTA */}
      <section className="pb-20 sm:pb-28">
        <Container>
          <div className="brass-top-edge bg-forest px-6 py-14 text-center text-ivory shadow-lift sm:px-12 sm:py-16">
            <p className="eyebrow text-brass-light">Direct, personal booking</p>
            <h2 className="mx-auto mt-4 max-w-2xl font-serif text-[2.5rem] font-medium leading-[1.08] tracking-[-0.02em] sm:text-[3.2rem]">
              Ready to plan a <em className="text-brass-light">comfortable stay?</em>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-ivory/75">
              Send your preferred dates and we will respond with verified availability and a clear,
              tailored quote — no payment or commitment required to enquire.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href="/enquire" variant="light" size="lg" withArrow>
                Enquire About Dates
              </ButtonLink>
              <ButtonLink href="/gallery" variant="outline-light" size="lg">
                View the Gallery
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
