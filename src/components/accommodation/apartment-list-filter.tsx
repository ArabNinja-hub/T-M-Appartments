"use client";

import { useState } from "react";
import type { Apartment } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ApartmentCard } from "./apartment-card";

type FilterKey = "all" | "1-2" | "3-4" | "5-plus";

const FILTERS: Array<{ key: FilterKey; label: string; matches: (apt: Apartment) => boolean }> = [
  { key: "all", label: "All apartments", matches: () => true },
  { key: "1-2", label: "Solo & couples (1–2)", matches: (a) => a.maxGuests >= 1 && a.bedrooms <= 1 },
  { key: "3-4", label: "Families & small groups (3–4)", matches: (a) => a.maxGuests >= 3 && a.maxGuests <= 4 },
  { key: "5-plus", label: "Larger groups (5+)", matches: (a) => a.maxGuests >= 5 },
];

export function ApartmentListFilter({ apartments }: { apartments: Apartment[] }) {
  const [active, setActive] = useState<FilterKey>("all");
  const current = FILTERS.find((f) => f.key === active)!;
  const visible = apartments.filter(current.matches);

  return (
    <div>
      <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label="Filter apartments by group size">
        {FILTERS.map((filter) => (
          <button
            key={filter.key}
            type="button"
            onClick={() => setActive(filter.key)}
            aria-pressed={active === filter.key}
            className={cn(
              "min-h-[42px] border px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] transition-colors",
              active === filter.key
                ? "border-forest bg-forest text-ivory"
                : "border-sand-deep bg-transparent text-charcoal hover:border-charcoal",
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "apartment" : "apartments"}.
      </p>

      {visible.length > 0 ? (
        <div className="grid gap-8 md:grid-cols-2 lg:gap-10">
          {visible.map((apartment, idx) => (
            <ApartmentCard key={apartment.id} apartment={apartment} priority={idx < 2} />
          ))}
        </div>
      ) : (
        <div className="border border-sand bg-linen/60 px-6 py-12 text-center">
          <h2 className="font-serif text-3xl font-medium text-charcoal">Travelling as a larger group?</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-stone">
            No single listing currently shows capacity for 5+ guests. Send an enquiry with your group
            size — we can advise on neighbouring apartments or combined options subject to availability.
          </p>
        </div>
      )}
    </div>
  );
}
