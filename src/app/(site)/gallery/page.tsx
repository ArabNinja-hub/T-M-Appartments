import { getRepository } from "@/lib/db";
import { buildPageMetadata } from "@/lib/seo";
import { getSiteSettings } from "@/lib/site-content";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";

export const metadata = buildPageMetadata({
  title: "Gallery",
  description:
    "Browse the T & M Apartments photo gallery — living spaces, bedrooms, equipped kitchens, bathrooms, workspaces and property exteriors.",
  path: "/gallery",
  image: "/images/placeholders/one-bedroom-living.jpg",
});

export default async function GalleryPage() {
  const [repo, settings] = await Promise.all([getRepository(), getSiteSettings()]);
  const images = await repo.listGalleryImages();

  return (
    <>
      <PageHero
        eyebrow="Property Gallery"
        title="A closer look at your home away from home."
        description="Explore the living areas, restful bedrooms, practical kitchens and thoughtful details across our apartments."
        image="/images/placeholders/one-bedroom-living.jpg"
        imageAlt="Warm neutral apartment lounge with armchair and timber console"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Gallery" }]}
      />

      <section aria-label="Photograph gallery" className="py-16 sm:py-24">
        <Container>
          {images.length > 0 ? (
            <GalleryGrid images={images} />
          ) : (
            <div className="border border-sand bg-linen/50 px-6 py-16 text-center">
              <h2 className="font-serif text-3xl font-medium text-charcoal">Photography coming soon</h2>
              <p className="mx-auto mt-3 max-w-md text-sm text-stone">
                We are preparing our property gallery. In the meantime, message us and we can share
                current photos and layout details directly.
              </p>
            </div>
          )}

          <div className="mt-16 flex flex-col items-center justify-between gap-6 border border-sand bg-forest p-8 text-ivory sm:p-10 lg:flex-row">
            <div>
              <p className="eyebrow text-brass-light">Like what you see?</p>
              <h2 className="mt-2 font-serif text-3xl font-medium sm:text-4xl">
                Check availability for your travel dates.
              </h2>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/enquire" variant="light" withArrow>
                Start an Enquiry
              </ButtonLink>
              <WhatsAppButton
                number={settings.whatsapp}
                context={{ type: "general" }}
                label="Ask on WhatsApp"
                variant="outline-light"
              />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
