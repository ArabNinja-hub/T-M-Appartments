"use client";

import { useState } from "react";
import { ArrowUpRight, Loader2, Map as MapIcon, MapPin } from "lucide-react";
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
        "relative flex min-h-[340px] flex-col overflow-hidden border border-sand bg-linen sm:min-h-[400px]",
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
            className="h-full min-h-[340px] w-full flex-1 border-0 sm:min-h-[400px]"
          />
        </>
      ) : (
        <div className="relative flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
          {/* Subtle architectural grid pattern */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #d3c7b4 1px, transparent 1px), linear-gradient(to bottom, #d3c7b4 1px, transparent 1px)",
              backgroundSize: "36px 36px",
            }}
          />
          <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-brass/40 bg-ivory text-brass-deep shadow-soft">
            <MapPin className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="relative mt-5 font-serif text-2xl font-medium text-charcoal">
            {hasEmbed ? "View our location on Google Maps" : "Exact location pin to be confirmed"}
          </h3>
          <p className="relative mt-2 max-w-sm text-sm leading-relaxed text-stone">
            {hasEmbed
              ? "Load the interactive map to explore the neighbourhood and plan your journey."
              : "Our public map pin is being finalised. Enquire with your travel plans and we will share directions, travel times and parking details directly."}
          </p>
          <div className="relative mt-6 flex flex-wrap justify-center gap-3">
            {hasEmbed ? (
              <Button type="button" variant="secondary" size="sm" onClick={() => setLoadMap(true)}>
                <MapIcon className="h-4 w-4" /> Load interactive map
              </Button>
            ) : (
              <WhatsAppButton
                number={settings.whatsapp}
                context={{ type: "general" }}
                label="Ask for directions"
                variant="secondary"
                size="sm"
              />
            )}
            {directionsUrl && (
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 px-3 text-[12px] font-bold uppercase tracking-[0.14em] text-charcoal underline-offset-4 hover:underline"
              >
                Open in Google Maps <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
