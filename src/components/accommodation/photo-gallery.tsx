"use client";

import Image from "next/image";
import { useState } from "react";
import { Expand, Images } from "lucide-react";
import type { PropertyImage } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ImageLightbox } from "@/components/ui/image-lightbox";
import { PlaceholderBadge } from "@/components/ui/placeholder-badge";

export function PhotoGallery({
  images,
  apartmentName,
}: {
  images: PropertyImage[];
  apartmentName: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[16/10] items-center justify-center border border-sand bg-linen text-stone text-sm">
        Photography for {apartmentName} will be added shortly.
      </div>
    );
  }

  const active = images[Math.min(activeIndex, images.length - 1)];
  const isPlaceholderSet = images.some((img) => img.isPlaceholder);

  return (
    <div>
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-linen group">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="relative block h-full w-full cursor-zoom-in text-left"
          aria-label={`Open photo gallery for ${apartmentName}`}
        >
          <Image
            src={active.url}
            alt={active.alt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
          />
          <span className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-charcoal/50 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            <Expand className="h-4 w-4" />
          </span>
        </button>
        <div className="pointer-events-none absolute left-4 bottom-4 flex flex-wrap items-center gap-2">
          {isPlaceholderSet && <PlaceholderBadge dark label="Placeholder photography" />}
        </div>
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="absolute bottom-4 right-4 inline-flex min-h-[40px] items-center gap-2 bg-ivory/95 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-charcoal shadow-soft hover:bg-white transition-colors"
        >
          <Images className="h-4 w-4" />
          View all {images.length} {images.length === 1 ? "photo" : "photos"}
        </button>
      </div>

      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-2.5 sm:grid-cols-6" role="list" aria-label={`${apartmentName} thumbnails`}>
          {images.map((image, idx) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Show photo ${idx + 1}: ${image.alt}`}
              aria-current={idx === activeIndex ? "true" : undefined}
              className={cn(
                "relative aspect-[4/3] overflow-hidden border-2 transition-all",
                idx === activeIndex
                  ? "border-forest opacity-100"
                  : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              <Image
                src={image.url}
                alt=""
                fill
                sizes="160px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <ImageLightbox
        images={images}
        index={activeIndex}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setActiveIndex}
      />
    </div>
  );
}
