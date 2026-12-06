"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { PropertyImage } from "@/lib/types";
import { Modal } from "./modal";
import { PlaceholderBadge } from "./placeholder-badge";

export function ImageLightbox({
  images,
  index,
  open,
  onClose,
  onIndexChange,
}: {
  images: PropertyImage[];
  index: number;
  open: boolean;
  onClose: () => void;
  onIndexChange: (nextIndex: number) => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const count = images.length;
  const safeIndex = count > 0 ? ((index % count) + count) % count : 0;
  const current = images[safeIndex];

  const goPrev = useCallback(() => {
    if (count > 1) onIndexChange((safeIndex - 1 + count) % count);
  }, [count, onIndexChange, safeIndex]);

  const goNext = useCallback(() => {
    if (count > 1) onIndexChange((safeIndex + 1) % count);
  }, [count, onIndexChange, safeIndex]);

  const handleKeys = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      }
    },
    [goNext, goPrev],
  );

  // Announce slide position to screen readers.
  useEffect(() => {
    // No-op effect kept minimal; aria-live region below handles announcements.
  }, [safeIndex]);

  if (!current) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Photo ${safeIndex + 1} of ${count}: ${current.alt}`}
      hideCloseButton
      initialFocusRef={closeRef}
      onKeyDown={handleKeys}
      className="max-w-6xl bg-charcoal border-white/10 overflow-hidden"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-ivory">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-ivory/70" aria-live="polite">
          {safeIndex + 1} / {count}
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close gallery (Escape)"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ivory/80 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full bg-black/30">
        <Image
          key={current.id}
          src={current.url}
          alt={current.alt}
          fill
          priority={open}
          sizes="(max-width: 1200px) 100vw, 1152px"
          className="object-contain"
        />
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-charcoal/70 text-ivory border border-white/20 hover:bg-charcoal transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-charcoal/70 text-ivory border border-white/20 hover:bg-charcoal transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between px-4 py-3.5 text-ivory/85">
        <p className="text-sm leading-snug">{current.alt}</p>
        {current.isPlaceholder && (
          <PlaceholderBadge dark label="Placeholder photo" className="shrink-0 self-start sm:self-auto" />
        )}
      </div>
    </Modal>
  );
}
