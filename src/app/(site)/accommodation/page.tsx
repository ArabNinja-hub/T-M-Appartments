import { getRepository } from "@/lib/db";
import { buildPageMetadata } from "@/lib/seo";
import { getSiteSettings } from "@/lib/site-content";
import { ApartmentListFilter } from "@/components/accommodation/apartment-list-filter";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";

export const metadata = buildPageMetadata({
  title: "Accommodation",
  description:
    "Explore self-contained one-bedroom and multi-bedroom apartment options at T & M Apartments. Compare guest capacity, amenities and layouts, then enquire for a tailored quote.",
  path: "/accommodation",
  image: "/images/placeholders/two-bedroom-living.jpg",
});

export default async function AccommodationPage() {
  const repo = await getRepository();
  const apartments = await repo.listApartments();
  const settings = await getSiteSettings();

  return (
    <>
      <PageHero
        eyebrow="Accommodation"
        title="Apartments made for settling in."
        description="Choose from self-contained layouts with space to work, cook and unwind. Share your dates and group size for a confirmed availability check and tailored quote."
        image="/images/placeholders/two-bedroom-living.jpg"
        imageAlt="Open-plan apartment lounge and dining area with natural daylight"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Accommodation" }]}
      />

      <section aria-label="Available apartment listings" className="py-16 sm:py-24">
        <Container>
          <ApartmentListFilter apartments={apartments} />

          <div className="mt-16 grid items-center gap-8 border border-sand bg-linen/60 p-8 sm:p-10 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="eyebrow text-brass-deep">Not sure which fits best?</p>
              <h2 className="mt-2 font-serif text-3xl font-medium text-charcoal">
                Tell us who is travelling and we&apos;ll recommend the right layout.
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone">
                Travelling with children, colleagues, or for an extended work assignment? Select
                &quot;Open to recommendations&quot; on the enquiry form and we will match you with the
                most suitable available option.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <ButtonLink href="/enquire" withArrow>
                Ask for a Recommendation
              </ButtonLink>
              <WhatsAppButton
                number={settings.whatsapp}
                context={{ type: "general" }}
                label="Message on WhatsApp"
                variant="secondary"
              />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
