"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  CreditCard,
  MessageSquareReply,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { EnquiryApartmentOption } from "@/components/enquiry/enquiry-form";
import { Button } from "@/components/ui/button";
import { addDaysISODate, isValidISODate, toISODate } from "@/lib/utils";

const QUICK_TRUST = [
  { icon: ShieldCheck, label: "Personally reviewed" },
  { icon: CreditCard, label: "No card required" },
  { icon: MessageSquareReply, label: "Reply via WhatsApp, phone or email" },
];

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
    const params = new URLSearchParams();
    if (apartmentId) params.set("apartment", apartmentId);
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    const guestCount = Number(guests);
    if (guestCount >= 1) params.set("guests", String(guestCount));
    router.push(`/enquire?${params.toString()}`);
  };

  const segmentInput =
    "field-input min-h-[48px] border-sand bg-white px-3.5 text-[14.5px] lg:border-0 lg:bg-transparent lg:px-0 lg:shadow-none lg:focus:border-0 lg:focus:shadow-none";

  return (
    <form
      onSubmit={onSubmit}
      className="brass-top-edge border border-sand bg-ivory p-5 shadow-[var(--shadow-hero-card)] sm:p-6 lg:p-5"
      aria-label="Check dates for your stay"
      noValidate
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-stretch lg:gap-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_0.72fr] lg:gap-0 lg:divide-x lg:divide-sand lg:border lg:border-sand lg:bg-white lg:px-2">
          <div className="lg:px-4 lg:py-2.5">
            <label
              htmlFor="quick-apartment"
              className="eyebrow mb-1 flex items-center gap-1.5 text-[9.5px] text-brass-deep"
            >
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" /> Apartment
            </label>
            <select
              id="quick-apartment"
              value={apartmentId}
              onChange={(e) => setApartmentId(e.target.value)}
              className={segmentInput}
            >
              <option value="">Any suitable apartment</option>
              {apartments.map((apt) => (
                <option key={apt.id} value={apt.id}>
                  {apt.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:px-4 lg:py-2.5">
            <label
              htmlFor="quick-checkin"
              className="eyebrow mb-1 flex items-center gap-1.5 text-[9.5px] text-brass-deep"
            >
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" /> Check-in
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
              className={segmentInput}
            />
          </div>

          <div className="lg:px-4 lg:py-2.5">
            <label
              htmlFor="quick-checkout"
              className="eyebrow mb-1 flex items-center gap-1.5 text-[9.5px] text-brass-deep"
            >
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" /> Check-out
            </label>
            <input
              id="quick-checkout"
              type="date"
              min={checkOutMin}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className={segmentInput}
            />
          </div>

          <div className="lg:px-4 lg:py-2.5">
            <label
              htmlFor="quick-guests"
              className="eyebrow mb-1 flex items-center gap-1.5 text-[9.5px] text-brass-deep"
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" /> Guests
            </label>
            <select
              id="quick-guests"
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className={segmentInput}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "guest" : "guests"}
                </option>
              ))}
            </select>
          </div>
        </div>

        <Button type="submit" variant="primary" size="lg" className="group w-full lg:h-full lg:min-w-[198px]">
          <span>Enquire for Dates</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Button>
      </div>

      <div className="mt-4 flex flex-col gap-2.5 border-t border-sand/80 pt-3.5 sm:flex-row sm:items-center sm:justify-between lg:px-1">
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
          {QUICK_TRUST.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-1.5 text-[11.5px] font-medium text-stone">
              <Icon className="h-3.5 w-3.5 text-brass-deep" aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
        {error ? (
          <p role="alert" className="text-[12px] font-semibold text-terracotta">
            {error}
          </p>
        ) : (
          <p className="hidden text-[11.5px] text-stone/90 sm:block">
            Availability verified before any booking is confirmed.
          </p>
        )}
      </div>
    </form>
  );
}
