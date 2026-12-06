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

          <div className="brass-top-edge mt-16 flex flex-col items-start justify-between gap-6 bg-forest p-8 text-ivory shadow-lift sm:p-11 lg:flex-row lg:items-center">
            <div>
              <p className="eyebrow text-brass-light">Like what you see?</p>
              <h2 className="mt-3 font-serif text-[2.15rem] leading-tight font-medium sm:text-[2.6rem]">
                Check availability for{" "}
                <em className="text-brass-light">your travel dates.</em>
              </h2>
              <p className="mt-2.5 text-[14px] text-ivory/75">
                Personally verified availability and a clear quote — no payment required to enquire.
              </p>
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
