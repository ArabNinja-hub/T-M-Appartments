import type { Metadata } from "next";
import { BUSINESS_NAME } from "@/config/site";
import { getSiteUrl } from "@/lib/env";
import { formatFullAddress } from "@/lib/site-content";
import type { Apartment, SiteSettings } from "@/lib/types";

export function buildPageMetadata({
  title,
  description,
  path = "/",
  image = "/images/placeholders/hero-living.jpg",
}: {
  title: string;
  description: string;
  path?: string;
  image?: string;
}): Metadata {
  const base = getSiteUrl();
  const url = `${base}${path}`;
  const imageUrl = image.startsWith("http") ? image : `${base}${image}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: BUSINESS_NAME,
      title: `${title} | ${BUSINESS_NAME}`,
      description,
      url,
      images: [{ url: imageUrl, alt: `${BUSINESS_NAME} — ${title}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${BUSINESS_NAME}`,
      description,
      images: [imageUrl],
    },
  };
}

/**
 * LodgingBusiness JSON-LD. Intentionally omits unconfirmed street address,
 * geo coordinates, aggregate ratings and prices rather than publishing fake data.
 */
export function buildLodgingJsonLd(settings: SiteSettings) {
  const base = getSiteUrl();
  const address = formatFullAddress(settings);
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    "@id": `${base}/#business`,
    name: BUSINESS_NAME,
    url: base,
    description: settings.aboutIntro,
    image: [`${base}/images/placeholders/exterior-courtyard.jpg`],
  };
  if (settings.phone) data.telephone = settings.phone;
  if (settings.email) data.email = settings.email;
  if (address) {
    data.address = {
      "@type": "PostalAddress",
      ...(settings.addressLine ? { streetAddress: settings.addressLine } : {}),
      ...(settings.cityRegion ? { addressLocality: settings.cityRegion } : {}),
      ...(settings.country ? { addressCountry: settings.country } : {}),
    };
  }
  if (settings.checkInTime && /^\d{2}:\d{2}/.test(settings.checkInTime)) {
    data.checkinTime = settings.checkInTime.slice(0, 5);
  }
  if (settings.checkOutTime && /^\d{2}:\d{2}/.test(settings.checkOutTime)) {
    data.checkoutTime = settings.checkOutTime.slice(0, 5);
  }
  return data;
}

export function buildApartmentJsonLd(apartment: Apartment) {
  const base = getSiteUrl();
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Apartment",
    name: `${apartment.name} — ${BUSINESS_NAME}`,
    description: apartment.summary,
    url: `${base}/accommodation/${apartment.slug}`,
    numberOfBedrooms: apartment.bedrooms,
    numberOfBathroomsTotal: apartment.bathrooms,
    occupancy: {
      "@type": "QuantitativeValue",
      maxValue: apartment.maxGuests,
    },
    containedInPlace: { "@id": `${base}/#business` },
  };
  if (apartment.images[0]) {
    const first = apartment.images[0].url;
    data.image = [first.startsWith("http") ? first : `${base}${first}`];
  }
  if (apartment.floorAreaSqm) {
    data.floorSize = {
      "@type": "QuantitativeValue",
      value: apartment.floorAreaSqm,
      unitCode: "MTK",
    };
  }
  return data;
}
