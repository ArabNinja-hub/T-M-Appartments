"use client";

import { useState } from "react";
import { ArrowUpRight, Loader2, Map as MapIcon, MapPin, Navigation } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { cn } from "@/lib/utils";

export function MapPanel({ settings, className }: { settings: SiteSettings; className?: string }) {
  const [loadMap, setLoadMap] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const hasEmbed = Boolean(settings.googleMapsEmbedUrl);
  const directionsUrl = settings.googleMapsDirectionsUrl;

  return (
    <div
      className={cn(
        "brass-top-edge relative flex min-h-[360px] flex-col overflow-hidden border border-sand bg-linen shadow-soft sm:min-h-[430px]",
        className,
      )}
    >
      {hasEmbed && loadMap ? (
        <>
          {!loaded && (
            <div className="absolute inset-0 flex items-center justify-center text-stone">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span className="sr-only">Loading map…</span>
            </div>
          )}
          <iframe
            src={settings.googleMapsEmbedUrl}
            title="Google Map showing the location of T & M Apartments"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            onLoad={() => setLoaded(true)}
            className="h-full min-h-[360px] w-full flex-1 border-0 sm:min-h-[430px]"
          />
        </>
      ) : (
        <div className="relative m-3 flex flex-1 flex-col items-center justify-center border border-sand-deep/60 px-6 py-12 text-center sm:m-4">
          {/* Architectural survey grid fading softly toward the edges */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_85%)]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #d3c7b4 1px, transparent 1px), linear-gradient(to bottom, #d3c7b4 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l border-t border-brass/60"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-brass/60"
          />

          <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-brass/35 bg-ivory text-brass-deep shadow-soft">
            <span className="absolute inset-1.5 rounded-full border border-sand" aria-hidden="true" />
            <MapPin className="relative h-6 w-6" aria-hidden="true" />
          </div>

          <p className="eyebrow relative mt-6 text-[9.5px] text-brass-deep">Arrival &amp; directions</p>
          <h3 className="relative mt-2.5 font-serif text-[1.85rem] leading-tight font-medium text-charcoal sm:text-[2.1rem]">
            {hasEmbed ? "Explore the neighbourhood" : "Exact location pin to be confirmed"}
          </h3>
          <p className="relative mt-3 max-w-sm text-[14px] leading-relaxed text-stone">
            {hasEmbed
              ? "Load the interactive Google Map to plan your journey and check nearby routes."
              : "Our public map pin is being finalised. Share your travel plans and we will send clear directions, travel guidance and parking details directly."}
          </p>

          <div className="relative mt-7 flex flex-wrap items-center justify-center gap-3">
            {hasEmbed ? (
              <Button type="button" variant="primary" size="sm" onClick={() => setLoadMap(true)}>
                <MapIcon className="h-4 w-4" /> Load interactive map
              </Button>
            ) : (
              <WhatsAppButton
                number={settings.whatsapp}
                context={{ type: "general" }}
                label="Ask for directions"
                variant="primary"
                size="sm"
              />
            )}
            {directionsUrl && (
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 border border-charcoal/25 bg-ivory px-4 text-[11.5px] font-bold uppercase tracking-[0.14em] text-charcoal transition-colors hover:border-charcoal"
              >
                <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                Open in Google Maps <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
