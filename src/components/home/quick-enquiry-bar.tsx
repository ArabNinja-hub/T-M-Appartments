"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { CalendarDays, Search, Users } from "lucide-react";
import type { EnquiryApartmentOption } from "@/components/enquiry/enquiry-form";
import { Button } from "@/components/ui/button";
import { addDaysISODate, isValidISODate, toISODate } from "@/lib/utils";

export function QuickEnquiryBar({ apartments }: { apartments: EnquiryApartmentOption[] }) {
  const router = useRouter();
  const today = useMemo(() => toISODate(), []);
  const [apartmentId, setApartmentId] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("2");
  const [error, setError] = useState<string | null>(null);

  const checkOutMin =
    isValidISODate(checkIn) && checkIn >= today ? addDaysISODate(checkIn, 1) : addDaysISODate(today, 1);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if ((checkIn && !isValidISODate(checkIn)) || (checkOut && !isValidISODate(checkOut))) {
      setError("Please choose valid calendar dates.");
      return;
    }
    if (checkIn && checkIn < today) {
      setError("Check-in cannot be in the past.");
      return;
    }
    if (checkIn && checkOut && checkOut <= checkIn) {
      setError("Check-out must be after check-in.");
      return;
    }
    const selected = apartments.find((a) => a.id === apartmentId);
    const guestCount = Number(guests);
    if (selected && guestCount > selected.maxGuests) {
      // Still route to full form so guest can adjust apartment preference with guidance.
    }
    const params = new URLSearchParams();
    if (apartmentId) params.set("apartment", apartmentId);
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (guestCount >= 1) params.set("guests", String(guestCount));
    router.push(`/enquire?${params.toString()}`);
  };

  return (
    <form
      onSubmit={onSubmit}
      className="border border-sand bg-ivory p-4 shadow-lift sm:p-5"
      aria-label="Check dates for your stay"
      noValidate
    >
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_0.75fr_auto] lg:items-end">
        <div>
          <label htmlFor="quick-apartment" className="eyebrow mb-1.5 block text-[10px] text-stone">
            Apartment
          </label>
          <select
            id="quick-apartment"
            value={apartmentId}
            onChange={(e) => setApartmentId(e.target.value)}
            className="field-input border-transparent bg-linen/60 hover:border-sand-deep"
          >
            <option value="">Any suitable apartment</option>
            {apartments.map((apt) => (
              <option key={apt.id} value={apt.id}>
                {apt.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="quick-checkin" className="eyebrow mb-1.5 flex items-center gap-1.5 text-[10px] text-stone">
            <CalendarDays className="h-3 w-3" /> Check-in
          </label>
          <input
            id="quick-checkin"
            type="date"
            min={today}
            value={checkIn}
            onChange={(e) => {
              const next = e.target.value;
              setCheckIn(next);
              if (isValidISODate(next) && checkOut && checkOut <= next) {
                setCheckOut(addDaysISODate(next, 1));
              }
            }}
            className="field-input border-transparent bg-linen/60 hover:border-sand-deep"
          />
        </div>

        <div>
          <label htmlFor="quick-checkout" className="eyebrow mb-1.5 flex items-center gap-1.5 text-[10px] text-stone">
            <CalendarDays className="h-3 w-3" /> Check-out
          </label>
          <input
            id="quick-checkout"
            type="date"
            min={checkOutMin}
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="field-input border-transparent bg-linen/60 hover:border-sand-deep"
          />
        </div>

        <div>
          <label htmlFor="quick-guests" className="eyebrow mb-1.5 flex items-center gap-1.5 text-[10px] text-stone">
            <Users className="h-3 w-3" /> Guests
          </label>
          <select
            id="quick-guests"
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            className="field-input border-transparent bg-linen/60 hover:border-sand-deep"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? "guest" : "guests"}
              </option>
            ))}
          </select>
        </div>

        <Button type="submit" size="lg" className="w-full lg:w-auto lg:whitespace-nowrap">
          <Search className="h-4 w-4" />
          Enquire for Dates
        </Button>
      </div>
      <div className="mt-2.5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11.5px] text-stone">
          Request a tailored quote — availability is personally verified before any booking is confirmed.
        </p>
        {error && (
          <p role="alert" className="text-[12px] font-semibold text-terracotta">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}
