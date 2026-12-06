import { getRepository } from "@/lib/db";
import { buildLodgingJsonLd } from "@/lib/seo";
import { getSiteSettings } from "@/lib/site-content";
import type { Apartment } from "@/lib/types";
import { MobileEnquiryBar } from "@/components/layout/mobile-enquiry-bar";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export default async function PublicSiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await getSiteSettings();
  let apartments: Apartment[] = [];
  try {
    const repo = await getRepository();
    apartments = await repo.listApartments();
  } catch (error) {
    console.error("[site-layout] Unable to load apartments for footer:", error);
  }

  const jsonLd = buildLodgingJsonLd(settings);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ivory focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-charcoal focus:shadow-lift"
      >
        Skip to main content
      </a>
      <SiteHeader
        whatsapp={settings.whatsapp}
        phone={settings.phone}
        previewMode={settings.previewMode}
      />
      <main id="main-content" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter settings={settings} apartments={apartments} />
      <MobileEnquiryBar whatsapp={settings.whatsapp} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
