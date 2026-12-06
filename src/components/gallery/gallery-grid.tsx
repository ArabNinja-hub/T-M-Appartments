"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Expand } from "lucide-react";
import { GALLERY_CATEGORY_LABELS, type GalleryCategory, type PropertyImage } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ImageLightbox } from "@/components/ui/image-lightbox";
import { PlaceholderBadge } from "@/components/ui/placeholder-badge";

type FilterValue = GalleryCategory | "all";

export function GalleryGrid({ images }: { images: PropertyImage[] }) {
  const [filter, setFilter] = useState<FilterValue>("all");
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // De-duplicate by URL so shared apartment photos appear once in the property gallery.
  const uniqueImages = useMemo(() => {
    const seen = new Set<string>();
    return images.filter((img) => {
      if (seen.has(img.url)) return false;
      seen.add(img.url);
      return true;
    });
  }, [images]);

  const availableCategories = useMemo(() => {
    const present = new Set(uniqueImages.map((i) => i.category));
    return (Object.keys(GALLERY_CATEGORY_LABELS) as GalleryCategory[]).filter((cat) => present.has(cat));
  }, [uniqueImages]);

  const filtered = useMemo(
    () => (filter === "all" ? uniqueImages : uniqueImages.filter((img) => img.category === filter)),
    [filter, uniqueImages],
  );

  return (
    <div>
      <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label="Filter gallery by room or area">
        <button
          type="button"
          onClick={() => setFilter("all")}
          aria-pressed={filter === "all"}
          className={cn(
            "min-h-[42px] border px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] transition-colors",
            filter === "all"
              ? "border-forest bg-forest text-ivory"
              : "border-sand-deep text-charcoal hover:border-charcoal",
          )}
        >
          All spaces ({uniqueImages.length})
        </button>
        {availableCategories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            aria-pressed={filter === cat}
            className={cn(
              "min-h-[42px] border px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] transition-colors",
              filter === cat
                ? "border-forest bg-forest text-ivory"
                : "border-sand-deep text-charcoal hover:border-charcoal",
            )}
          >
            {GALLERY_CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {filtered.length} {filtered.length === 1 ? "photograph" : "photographs"}.
      </p>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((image, idx) => {
          // Editorial rhythm: every 5th item spans 2 columns on large screens.
          const wide = filter === "all" && idx % 5 === 0;
          return (
            <button
              key={image.id}
              type="button"
              onClick={() => {
                setLightboxIndex(idx);
                setLightboxOpen(true);
              }}
              aria-label={`Enlarge photo: ${image.alt}`}
              className={cn(
                "group relative block overflow-hidden bg-linen text-left",
                wide ? "aspect-[4/3] sm:col-span-2 sm:aspect-[16/9]" : "aspect-[4/3]",
              )}
            >
              <Image
                src={image.url}
                alt={image.alt}
                fill
                sizes={wide ? "(max-width: 1024px) 100vw, 66vw" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"}
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/25 to-transparent transition-opacity group-hover:from-charcoal/90"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
                <div>
                  <span className="block text-[10.5px] font-bold uppercase tracking-[0.18em] text-brass-light">
                    {GALLERY_CATEGORY_LABELS[image.category]}
                  </span>
                  {image.isPlaceholder && (
                    <span className="mt-1 block text-[11px] font-medium text-ivory">Placeholder photograph</span>
                  )}
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/30 bg-charcoal/35 text-white transition-colors group-hover:bg-ivory group-hover:text-charcoal">
                  <Expand className="h-4 w-4" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {filtered.some((img) => img.isPlaceholder) && (
        <div className="mt-8 flex justify-center">
          <PlaceholderBadge label="Images shown are placeholders pending real property photography" />
        </div>
      )}

      <ImageLightbox
        images={filtered}
        index={lightboxIndex}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setLightboxIndex}
      />
    </div>
  );
}
