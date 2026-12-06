import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Bath, BedDouble, Check, Images, Users } from "lucide-react";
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
  const detailHref = `/accommodation/${apartment.slug}`;

  return (
    <article className="group relative flex h-full flex-col border border-sand bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-brass/50 hover:shadow-lift">
      <Link
        href={detailHref}
        className="relative block aspect-[16/11] overflow-hidden bg-linen"
        aria-label={`View ${apartment.name}`}
      >
        {cover ? (
          <Image
            src={cover.url}
            alt={cover.alt}
            fill
            priority={priority}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 580px"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-6 text-center text-sm text-stone">
            Photography coming soon
          </div>
        )}

        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3.5">
          <span className="inline-flex items-center gap-1.5 border border-white/50 bg-ivory/95 px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-charcoal shadow-sm backdrop-blur-sm">
            <Users className="h-3.5 w-3.5 text-brass-deep" aria-hidden="true" />
            Up to {apartment.maxGuests} {pluralize(apartment.maxGuests, "guest")}
          </span>
          {apartment.images.length > 1 && (
            <span className="inline-flex items-center gap-1.5 bg-charcoal/65 px-2.5 py-1.5 text-[11px] font-medium text-ivory backdrop-blur-sm">
              <Images className="h-3.5 w-3.5" aria-hidden="true" />
              {apartment.images.length}
            </span>
          )}
        </div>

        {apartment.isPlaceholder && (
          <div className="absolute bottom-3.5 left-3.5">
            <PlaceholderBadge dark label="Sample layout" />
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-6 sm:p-8">
        {apartment.tagline && (
          <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-brass-deep">
            {apartment.tagline}
          </p>
        )}

        <h3 className="mt-2 font-serif text-[2.1rem] leading-[1.08] font-medium tracking-[-0.015em] text-charcoal">
          <Link href={detailHref} className="transition-colors hover:text-brass-deep">
            {apartment.name}
          </Link>
        </h3>

        <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] font-medium text-stone">
          <span className="inline-flex items-center gap-1.5">
            <BedDouble className="h-4 w-4 text-brass-deep" aria-hidden="true" />
            {apartment.bedrooms} {pluralize(apartment.bedrooms, "bedroom")}
          </span>
          <span aria-hidden="true" className="h-3 w-px bg-sand-deep" />
          <span className="inline-flex items-center gap-1.5">
            <Bath className="h-4 w-4 text-brass-deep" aria-hidden="true" />
            {apartment.bathrooms} {pluralize(apartment.bathrooms, "bathroom")}
          </span>
          <span aria-hidden="true" className="h-3 w-px bg-sand-deep" />
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-4 w-4 text-brass-deep" aria-hidden="true" />
            Sleeps {apartment.maxGuests}
          </span>
        </div>

        <p className="mt-4 line-clamp-3 text-[14.5px] leading-relaxed text-stone">{apartment.summary}</p>

        {topAmenities.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2" aria-label="Key amenities">
            {topAmenities.map((label) => (
              <li key={label} className="inline-flex items-center gap-1.5 text-[12px] font-medium text-charcoal/80">
                <Check className="h-3.5 w-3.5 text-brass-deep" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto pt-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-sand pt-5">
            <PriceDisplay nightlyRate={apartment.nightlyRate} currency={apartment.currency} size="sm" />
            <div className="flex items-center gap-2.5">
              <Link
                href={detailHref}
                aria-label={`Explore ${apartment.name}`}
                className="group/explore inline-flex min-h-[42px] items-center gap-1.5 px-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-charcoal transition-colors hover:text-brass-deep"
              >
                Details
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover/explore:translate-x-0.5 group-hover/explore:-translate-y-0.5" />
              </Link>
              <Link
                href={`/enquire?apartment=${encodeURIComponent(apartment.id)}`}
                className="inline-flex min-h-[42px] items-center gap-2 border border-forest bg-forest px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-ivory transition-colors hover:border-forest-light hover:bg-forest-light"
              >
                Enquire
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
