import { getRepository } from "@/lib/db";
import { getSiteSettings } from "@/lib/site-content";
import type { Apartment } from "@/lib/types";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { NotFoundContent } from "@/components/ui/not-found-content";

/** Root 404 (also emitted as 404.html in static GitHub Pages exports). */
export default async function RootNotFound() {
  const settings = await getSiteSettings();
  let apartments: Apartment[] = [];
  try {
    const repo = await getRepository();
    apartments = await repo.listApartments();
  } catch {
    // Render 404 with empty apartment footer links if data is unavailable.
  }

  return (
    <>
      <SiteHeader
        whatsapp={settings.whatsapp}
        phone={settings.phone}
        previewMode={settings.previewMode}
      />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <NotFoundContent />
      </main>
      <SiteFooter settings={settings} apartments={apartments} />
    </>
  );
}
