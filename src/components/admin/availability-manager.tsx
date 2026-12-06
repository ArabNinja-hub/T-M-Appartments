"use client";

import { useActionState, useMemo } from "react";
import { CalendarOff, Info } from "lucide-react";
import { INITIAL_ACTION_STATE } from "@/lib/admin/action-types";
import { addAvailabilityBlockAction, deleteAvailabilityBlockAction } from "@/lib/admin/actions";
import type { Apartment, AvailabilityBlock } from "@/lib/types";
import { addDaysISODate, calculateNights, formatDisplayDate, pluralize, toISODate } from "@/lib/utils";
import { ActionFeedback, FieldError, SubmitButton } from "./action-feedback";
import { ConfirmDeleteForm } from "./confirm-delete-form";

export function AvailabilityManager({
  apartments,
  blocks,
}: {
  apartments: Apartment[];
  blocks: AvailabilityBlock[];
}) {
  const [state, formAction] = useActionState(addAvailabilityBlockAction, INITIAL_ACTION_STATE);
  const today = useMemo(() => toISODate(), []);
  const tomorrow = useMemo(() => addDaysISODate(today, 1), [today]);
  const apartmentMap = useMemo(() => new Map(apartments.map((a) => [a.id, a.name])), [apartments]);

  const upcoming = blocks.filter((b) => b.endDate > today);
  const past = blocks.filter((b) => b.endDate <= today);

  return (
    <div className="space-y-8">
      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Add block */}
        <form
          key={state.ok && state.message ? `reset-${state.message}` : "block-initial"}
          action={formAction}
          className="space-y-5 border border-sand bg-white p-6 lg:col-span-5"
        >
          <h2 className="font-serif text-2xl font-semibold text-charcoal">Block unavailable dates</h2>
          <p className="text-[13px] leading-relaxed text-stone">
            Record direct bookings, owner stays or maintenance so guests see an advisory notice when
            selecting overlapping dates.
          </p>
          <ActionFeedback state={state} />

          <div>
            <label htmlFor="block-apartment" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Apartment <span className="text-terracotta">*</span>
            </label>
            <select id="block-apartment" name="apartmentId" required className="field-input">
              {apartments.map((apt) => (
                <option key={apt.id} value={apt.id}>{apt.name}</option>
              ))}
            </select>
            <FieldError message={state.fieldErrors?.apartmentId} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="block-start" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
                First unavailable night <span className="text-terracotta">*</span>
              </label>
              <input id="block-start" name="startDate" type="date" min={today} required className="field-input" />
              <FieldError message={state.fieldErrors?.startDate} />
            </div>
            <div>
              <label htmlFor="block-end" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
                Available again on <span className="text-terracotta">*</span>
              </label>
              <input id="block-end" name="endDate" type="date" min={tomorrow} required className="field-input" />
              <FieldError message={state.fieldErrors?.endDate} />
            </div>
          </div>

          <div>
            <label htmlFor="block-reason" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Internal reason <span className="text-terracotta">*</span>
            </label>
            <input
              id="block-reason"
              name="reason"
              required
              maxLength={160}
              className="field-input"
              placeholder="e.g. Direct booking, Maintenance, Owner stay"
            />
            <p className="mt-1 text-[11.5px] text-stone">Reasons are private — guests only see that dates overlap an unavailable period.</p>
            <FieldError message={state.fieldErrors?.reason} />
          </div>

          <SubmitButton className="w-full" pendingLabel="Adding block…">
            <CalendarOff className="h-3.5 w-3.5" /> Add Unavailable Period
          </SubmitButton>
        </form>

        {/* Rates summary */}
        <div className="space-y-6 lg:col-span-7">
          <section aria-labelledby="rates-summary" className="border border-sand bg-white p-6">
            <h2 id="rates-summary" className="font-serif text-2xl font-semibold text-charcoal">Nightly rates</h2>
            <p className="mt-1 text-[13px] text-stone">
              Rates left blank display &quot;Price on enquiry&quot; so you can quote by stay length and season.
            </p>
            <ul className="mt-4 divide-y divide-sand border-y border-sand">
              {apartments.map((apt) => (
                <li key={apt.id} className="flex items-center justify-between gap-4 py-3">
                  <div>
                    <p className="text-[14px] font-semibold text-charcoal">{apt.name}</p>
                    <p className="text-[12.5px] text-stone">
                      {apt.nightlyRate !== null
                        ? `${apt.currency} ${apt.nightlyRate.toLocaleString()} / night`
                        : "Price on enquiry"}
                    </p>
                  </div>
                  <a
                    href={`/admin/apartments/${apt.id}`}
                    className="text-[12px] font-bold uppercase tracking-[0.1em] text-brass-deep hover:underline"
                  >
                    Edit rate
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <div className="flex items-start gap-3 border border-sand bg-linen/70 p-5 text-[13px] leading-relaxed text-stone">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brass-deep" />
            <p>
              <strong className="text-charcoal">How availability works:</strong> This calendar stores
              periods you mark unavailable — it never auto-confirms reservations. Even when dates show
              no blocks, guests are told our team will verify live availability before confirming.
            </p>
          </div>
        </div>
      </div>

      {/* Upcoming blocks list */}
      <section aria-labelledby="upcoming-blocks" className="border border-sand bg-white">
        <div className="border-b border-sand px-6 py-4">
          <h2 id="upcoming-blocks" className="text-[13px] font-bold uppercase tracking-[0.12em] text-charcoal">
            Active &amp; upcoming unavailable periods ({upcoming.length})
          </h2>
        </div>
        {upcoming.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-stone">
            No blocked periods recorded. All dates currently show no host-marked conflicts.
          </p>
        ) : (
          <ul className="divide-y divide-sand">
            {upcoming.map((block) => {
              const nights = calculateNights(block.startDate, block.endDate);
              return (
                <li key={block.id} className="flex flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[14px] font-semibold text-charcoal">
                      {apartmentMap.get(block.apartmentId) ?? "Deleted apartment"}
                    </p>
                    <p className="mt-0.5 text-[13px] text-charcoal/85">
                      {formatDisplayDate(block.startDate)} → {formatDisplayDate(block.endDate)}{" "}
                      <span className="text-stone">({nights} {pluralize(nights, "night")})</span>
                    </p>
                    <p className="mt-0.5 text-[12.5px] text-stone">Reason: {block.reason}</p>
                  </div>
                  <ConfirmDeleteForm
                    action={deleteAvailabilityBlockAction}
                    hiddenFields={{ id: block.id }}
                    confirmMessage="Remove this unavailable period? Guests will no longer see a date conflict for these nights."
                    label="Remove block"
                  />
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {past.length > 0 && (
        <details className="border border-sand bg-white px-6 py-4">
          <summary className="cursor-pointer text-[13px] font-semibold text-stone">
            Past unavailable periods ({past.length})
          </summary>
          <ul className="mt-3 divide-y divide-sand">
            {past.map((block) => (
              <li key={block.id} className="flex items-center justify-between gap-4 py-3 text-[13px] text-stone">
                <span>
                  {apartmentMap.get(block.apartmentId) ?? "Apartment"} · {block.startDate} → {block.endDate} ({block.reason})
                </span>
                <ConfirmDeleteForm
                  action={deleteAvailabilityBlockAction}
                  hiddenFields={{ id: block.id }}
                  confirmMessage="Delete this past availability record?"
                  label="Delete"
                />
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
