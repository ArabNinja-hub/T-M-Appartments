import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bath, BedDouble, Users } from "lucide-react";
import { getAmenity } from "@/config/amenities";
import type { Apartment } from "@/lib/types";
import { pluralize } from "@/lib/utils";
import { PlaceholderBadge } from "@/components/ui/placeholder-badge";
import { PriceDisplay } from "./price-display";

export function ApartmentCard({ apartment, priority = false }: { apartment: Apartment; priority?: boolean }) {
  const cover = apartment.images[0];
  const topAmenities = apartment.amenities
    .map((key) => getAmenity(key)?.label)
    .filter((label): label is string => Boolean(label))
    .slice(0, 3);

  return (
    <article className="group flex h-full flex-col border border-sand bg-white transition-shadow duration-300 hover:shadow-soft">
      <Link
        href={`/accommodation/${apartment.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-linen"
        aria-label={`View ${apartment.name}`}
      >
        {cover ? (
          <Image
            src={cover.url}
            alt={cover.alt}
            fill
            priority={priority}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 560px"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-6 text-center text-sm text-stone">
            Photography coming soon
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span className="bg-ivory/95 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-charcoal">
            Up to {apartment.maxGuests} {pluralize(apartment.maxGuests, "guest")}
          </span>
        </div>
        {apartment.isPlaceholder && (
          <div className="absolute bottom-3 left-3">
            <PlaceholderBadge dark label="Sample layout" />
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] font-medium text-stone">
          <span className="inline-flex items-center gap-1.5">
            <BedDouble className="h-4 w-4 text-brass-deep" aria-hidden="true" />
            {apartment.bedrooms} {pluralize(apartment.bedrooms, "bedroom")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Bath className="h-4 w-4 text-brass-deep" aria-hidden="true" />
            {apartment.bathrooms} {pluralize(apartment.bathrooms, "bathroom")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-4 w-4 text-brass-deep" aria-hidden="true" />
            Sleeps {apartment.maxGuests}
          </span>
        </div>

        <h3 className="mt-3 font-serif text-[2rem] leading-tight font-medium text-charcoal">
          <Link href={`/accommodation/${apartment.slug}`} className="transition-colors hover:text-brass-deep">
            {apartment.name}
          </Link>
        </h3>
        <p className="mt-2.5 line-clamp-3 text-[14.5px] leading-relaxed text-stone">{apartment.summary}</p>

        {topAmenities.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Key amenities">
            {topAmenities.map((label) => (
              <li
                key={label}
                className="border border-sand bg-ivory px-2.5 py-1 text-[11px] font-medium text-stone"
              >
                {label}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex items-end justify-between gap-4 border-t border-sand pt-5">
          <PriceDisplay nightlyRate={apartment.nightlyRate} currency={apartment.currency} size="sm" />
          <div className="flex items-center gap-3">
            <Link
              href={`/enquire?apartment=${encodeURIComponent(apartment.id)}`}
              className="inline-flex min-h-[40px] items-center border border-forest px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-forest transition-colors hover:bg-forest hover:text-ivory"
            >
              Enquire
            </Link>
            <Link
              href={`/accommodation/${apartment.slug}`}
              aria-label={`Explore ${apartment.name}`}
              className="inline-flex h-10 w-10 items-center justify-center text-charcoal transition-transform hover:translate-x-0.5"
            >
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
