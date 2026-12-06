"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams, type ReadonlyURLSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  AlertCircle,
  ArrowUpRight,
  CalendarCheck,
  Check,
  Copy,
  Info,
  Loader2,
  LockKeyhole,
  Send,
} from "lucide-react";
import { ENQUIRY_DISCLAIMER } from "@/config/site";
import {
  enquirySubmissionSchema,
  type EnquirySubmissionData,
  type EnquirySubmissionInput,
} from "@/lib/validation/enquiry";
import { normalizeWhatsAppNumber } from "@/lib/whatsapp";
import { addDaysISODate, cn, formatDisplayDate, isValidISODate, toISODate } from "@/lib/utils";
import type { PreferredContactMethod } from "@/lib/types";
import { Button, buttonClasses } from "@/components/ui/button";

export interface EnquiryApartmentOption {
  id: string;
  slug: string;
  name: string;
  maxGuests: number;
}

interface AvailabilityState {
  status: "idle" | "checking" | "clear" | "conflict" | "error";
  message: string;
  key?: string;
}

interface StaticHandoffState {
  summary: string;
  whatsappUrl: string | null;
  emailUrl: string | null;
}

export interface EnquiryFormProps {
  apartments: EnquiryApartmentOption[];
  initialApartmentId?: string;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: number;
  initialPreferredContact?: PreferredContactMethod;
  headingId?: string;
  className?: string;
  businessWhatsApp?: string;
  businessEmail?: string;
}

/**
 * On static hosts (GitHub Pages), query params are read client-side inside a
 * Suspense boundary and key the inner form so QuickEnquiryBar navigation pre-fills.
 * Full-stack mode continues to use server-resolved initial props unchanged.
 */
export function EnquiryForm(props: EnquiryFormProps) {
  const searchParams = useSearchParams();
  const isStaticSite = process.env.NEXT_PUBLIC_STATIC_SITE === "1";
  const paramsKey = isStaticSite ? searchParams.toString() : "server";
  return (
    <EnquiryFormInner
      key={paramsKey}
      {...props}
      staticParams={isStaticSite ? searchParams : null}
    />
  );
}

const ALLOWED_CONTACTS: PreferredContactMethod[] = ["whatsapp", "phone", "email"];

function EnquiryFormInner({
  apartments,
  initialApartmentId: propApartmentId = "",
  initialCheckIn: propCheckIn = "",
  initialCheckOut: propCheckOut = "",
  initialGuests: propGuests = 2,
  initialPreferredContact: propPreferredContact = "whatsapp",
  headingId,
  className,
  businessWhatsApp = "",
  businessEmail = "",
  staticParams,
}: EnquiryFormProps & { staticParams: ReadonlyURLSearchParams | null }) {
  const router = useRouter();
  const isStaticSite = staticParams !== null;
  const initialApartmentId = staticParams?.get("apartment") ?? propApartmentId;
  const initialCheckIn = staticParams?.get("checkIn") ?? propCheckIn;
  const initialCheckOut = staticParams?.get("checkOut") ?? propCheckOut;
  const parsedStaticGuests = Number.parseInt(staticParams?.get("guests") ?? "", 10);
  const initialGuests = Number.isFinite(parsedStaticGuests) ? parsedStaticGuests : propGuests;
  const staticContact = staticParams?.get("preferredContact") as PreferredContactMethod | null;
  const initialPreferredContact =
    staticContact && ALLOWED_CONTACTS.includes(staticContact) ? staticContact : propPreferredContact;
  const today = useMemo(() => toISODate(), []);
  const tomorrow = useMemo(() => addDaysISODate(today, 1), [today]);
  const formStartedAt = useRef<number>(0);
  const [serverError, setServerError] = useState<string | null>(null);
  const [availabilityResult, setAvailabilityResult] = useState<AvailabilityState | null>(null);
  const [staticHandoff, setStaticHandoff] = useState<StaticHandoffState | null>(null);
  const [copied, setCopied] = useState(false);
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const handoffRef = useRef<HTMLDivElement>(null);

  const validInitialApartment = apartments.some((a) => a.id === initialApartmentId || a.slug === initialApartmentId)
    ? (apartments.find((a) => a.id === initialApartmentId || a.slug === initialApartmentId)?.id ?? "")
    : "";

  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting, submitCount },
  } = useForm<EnquirySubmissionInput, unknown, EnquirySubmissionData>({
    resolver: zodResolver(enquirySubmissionSchema),
    defaultValues: {
      apartmentId: validInitialApartment,
      checkIn: isValidISODate(initialCheckIn) && initialCheckIn >= today ? initialCheckIn : "",
      checkOut:
        isValidISODate(initialCheckOut) && initialCheckOut > initialCheckIn
          ? initialCheckOut
          : "",
      guests: Math.min(Math.max(initialGuests || 2, 1), 20),
      fullName: "",
      email: "",
      phone: "",
      preferredContact: initialPreferredContact,
      message: "",
      consent: undefined,
      companyWebsite: "",
    },
    mode: "onTouched",
  });

  const watched = useWatch({ control });
  const watchedApartmentId = watched.apartmentId ?? "";
  const watchedCheckIn = watched.checkIn ?? "";
  const watchedCheckOut = watched.checkOut ?? "";
  const watchedGuests = Number(watched.guests ?? 1);
  const watchedContact = watched.preferredContact;

  const selectedApartment = apartments.find((a) => a.id === watchedApartmentId);
  const exceedsCapacity = Boolean(selectedApartment && watchedGuests > selectedApartment.maxGuests);
  const checkOutMin =
    isValidISODate(watchedCheckIn) && watchedCheckIn >= today
      ? addDaysISODate(watchedCheckIn, 1)
      : tomorrow;

  const canCheckAvailability = Boolean(
    watchedApartmentId &&
      isValidISODate(watchedCheckIn) &&
      isValidISODate(watchedCheckOut) &&
      watchedCheckOut > watchedCheckIn,
  );
  // Static hosts have no calendar database — never claim "no blocked dates on record" there.
  const lookupKey = !isStaticSite && canCheckAvailability
    ? `${watchedApartmentId}|${watchedCheckIn}|${watchedCheckOut}`
    : "";

  const availability: AvailabilityState = !lookupKey
    ? { status: "idle", message: "" }
    : availabilityResult?.key === lookupKey
      ? availabilityResult
      : { status: "checking", message: "Checking host-marked calendar blocks…", key: lookupKey };

  // Advisory blocked-date lookup (never presented as confirmed availability).
  // State is only updated inside async callbacks keyed to the exact query.
  useEffect(() => {
    if (!lookupKey) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          apartmentId: watchedApartmentId,
          checkIn: watchedCheckIn,
          checkOut: watchedCheckOut,
        });
        const res = await fetch(`/api/enquiries/availability?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Lookup unavailable");
        const data = (await res.json()) as { hasKnownConflict: boolean; message: string };
        setAvailabilityResult({
          key: lookupKey,
          status: data.hasKnownConflict ? "conflict" : "clear",
          message: data.message,
        });
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setAvailabilityResult({
          key: lookupKey,
          status: "error",
          message: "Live calendar check unavailable — our team will verify your dates manually.",
        });
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [lookupKey, watchedApartmentId, watchedCheckIn, watchedCheckOut]);

  const hasErrors = Object.keys(errors).length > 0;

  const onInvalid = () => {
    requestAnimationFrame(() => errorSummaryRef.current?.focus());
  };

  const onSubmit = async (values: EnquirySubmissionData) => {
    setServerError(null);
    setStaticHandoff(null);
    if (selectedApartment && Number(values.guests) > selectedApartment.maxGuests) {
      setError("guests", {
        type: "validate",
        message: `${selectedApartment.name} sleeps up to ${selectedApartment.maxGuests} guests.`,
      });
      return;
    }

    if (isStaticSite) {
      const apartmentLabel = selectedApartment?.name ?? "Open to recommendations";
      const summary = [
        "Hello T & M Apartments,",
        "",
        "I would like to enquire about a stay:",
        `Apartment: ${apartmentLabel}`,
        `Check-in: ${formatDisplayDate(values.checkIn)} (${values.checkIn})`,
        `Check-out: ${formatDisplayDate(values.checkOut)} (${values.checkOut})`,
        `Guests: ${values.guests}`,
        "",
        `Name: ${values.fullName}`,
        `Email: ${values.email}`,
        `Phone / WhatsApp: ${values.phone}`,
        `Preferred reply: ${{ whatsapp: "WhatsApp", phone: "Phone call", email: "Email" }[values.preferredContact] ?? values.preferredContact}`,
        values.message ? `Notes: ${values.message}` : null,
        "",
        "I understand this is a booking enquiry, not a confirmed reservation. Please confirm availability and a tailored quote.",
      ]
        .filter((line): line is string => line !== null)
        .join("\n");

      const waNumber = normalizeWhatsAppNumber(businessWhatsApp);
      const trimmedEmail = businessEmail.trim();
      setCopied(false);
      setStaticHandoff({
        summary,
        whatsappUrl: waNumber ? `https://wa.me/${waNumber}?text=${encodeURIComponent(summary)}` : null,
        emailUrl: trimmedEmail
          ? `mailto:${trimmedEmail}?subject=${encodeURIComponent(
              `Booking enquiry ${values.checkIn} to ${values.checkOut} — ${values.fullName}`,
            )}&body=${encodeURIComponent(summary)}`
          : null,
      });
      requestAnimationFrame(() => handoffRef.current?.focus());
      return;
    }

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          formStartedAt: formStartedAt.current,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        if (result.fieldErrors && typeof result.fieldErrors === "object") {
          for (const [field, message] of Object.entries(result.fieldErrors)) {
            if (field !== "form") {
              setError(field as keyof EnquirySubmissionInput, {
                type: "server",
                message: String(message),
              });
            }
          }
        }
        setServerError(result.error ?? "We could not submit your enquiry. Please try again.");
        errorSummaryRef.current?.focus();
        return;
      }
      router.push(`/enquire/confirmation?ref=${encodeURIComponent(result.reference)}`);
    } catch {
      setServerError(
        "Network connection interrupted. Your enquiry has not been sent — please check your connection and try again.",
      );
      errorSummaryRef.current?.focus();
    }
  };

  const fieldError = (name: keyof EnquirySubmissionInput) => {
    const err = errors[name];
    return err?.message ? String(err.message) : undefined;
  };

  return (
    <form
      onFocusCapture={() => {
        if (!formStartedAt.current) formStartedAt.current = Date.now();
      }}
      onSubmit={(event) => {
        void handleSubmit(onSubmit, onInvalid)(event);
      }}
      noValidate
      aria-labelledby={headingId}
      className={cn("space-y-6", className)}
    >
      {/* Honeypot — visually hidden from humans, ignored by assistive tech */}
      <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="companyWebsite">Company website</label>
        <input
          id="companyWebsite"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register("companyWebsite")}
        />
      </div>

      {(serverError || (hasErrors && submitCount > 0)) && (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          className="border-l-2 border-terracotta bg-terracotta/[0.06] px-4 py-3 text-sm text-terracotta outline-none"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">{serverError ?? "Please correct the highlighted fields below."}</p>
              {!serverError && (
                <ul className="mt-1 list-inside list-disc text-[13px]">
                  {Object.entries(errors).slice(0, 5).map(([key, err]) => (
                    <li key={key}>{String((err as { message?: string })?.message ?? "Invalid value")}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {isStaticSite && (
        <div className="flex items-start gap-2.5 border border-sand bg-linen/60 px-4 py-3 text-[12.5px] leading-relaxed text-stone">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-brass-deep" aria-hidden="true" />
          <p>
            <strong className="text-charcoal">Direct handoff on this preview host:</strong> your
            validated stay details are prepared for WhatsApp or email rather than stored in an
            online inbox with a reference number.
          </p>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="enquiry-apartment" className="mb-1.5 block text-[12px] font-bold uppercase tracking-[0.14em] text-charcoal">
            Apartment preference
          </label>
          <select
            id="enquiry-apartment"
            className="field-input"
            aria-invalid={Boolean(errors.apartmentId)}
            aria-describedby={selectedApartment ? "apartment-capacity-hint" : undefined}
            {...register("apartmentId", {
              onChange: () => clearErrors("guests"),
            })}
          >
            <option value="">Open to recommendations — help me choose</option>
            {apartments.map((apt) => (
              <option key={apt.id} value={apt.id}>
                {apt.name} (up to {apt.maxGuests} guests)
              </option>
            ))}
          </select>
          {selectedApartment && (
            <p id="apartment-capacity-hint" className="mt-1.5 text-[12.5px] text-stone">
              {selectedApartment.name} accommodates up to {selectedApartment.maxGuests} guests.
            </p>
          )}
          {fieldError("apartmentId") && <p className="mt-1 text-[13px] text-terracotta">{fieldError("apartmentId")}</p>}
        </div>

        <div>
          <label htmlFor="enquiry-checkin" className="mb-1.5 block text-[12px] font-bold uppercase tracking-[0.14em] text-charcoal">
            Check-in <span className="text-terracotta">*</span>
          </label>
          <input
            id="enquiry-checkin"
            type="date"
            min={today}
            className="field-input"
            aria-invalid={Boolean(errors.checkIn)}
            aria-describedby={errors.checkIn ? "err-checkin" : undefined}
            {...register("checkIn", {
              onChange: (event) => {
                const next = String(event.target.value ?? "");
                const currentOut = String(getValues("checkOut") ?? "");
                if (isValidISODate(next) && (!currentOut || currentOut <= next)) {
                  setValue("checkOut", addDaysISODate(next, 1), { shouldValidate: true });
                }
              },
            })}
          />
          {fieldError("checkIn") && (
            <p id="err-checkin" className="mt-1 text-[13px] text-terracotta">
              {fieldError("checkIn")}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="enquiry-checkout" className="mb-1.5 block text-[12px] font-bold uppercase tracking-[0.14em] text-charcoal">
            Check-out <span className="text-terracotta">*</span>
          </label>
          <input
            id="enquiry-checkout"
            type="date"
            min={checkOutMin}
            className="field-input"
            aria-invalid={Boolean(errors.checkOut)}
            aria-describedby={errors.checkOut ? "err-checkout" : undefined}
            {...register("checkOut")}
          />
          {fieldError("checkOut") && (
            <p id="err-checkout" className="mt-1 text-[13px] text-terracotta">
              {fieldError("checkOut")}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="enquiry-guests" className="mb-1.5 block text-[12px] font-bold uppercase tracking-[0.14em] text-charcoal">
            Number of guests <span className="text-terracotta">*</span>
          </label>
          <input
            id="enquiry-guests"
            type="number"
            min={1}
            max={selectedApartment?.maxGuests ?? 20}
            inputMode="numeric"
            className="field-input"
            aria-invalid={Boolean(errors.guests) || exceedsCapacity}
            aria-describedby={errors.guests || exceedsCapacity ? "err-guests" : undefined}
            {...register("guests")}
          />
          {(fieldError("guests") || exceedsCapacity) && (
            <p id="err-guests" className="mt-1 text-[13px] text-terracotta">
              {fieldError("guests") ??
                `This apartment sleeps up to ${selectedApartment?.maxGuests}. Choose a larger option or select "Open to recommendations" and tell us about your group.`}
            </p>
          )}
        </div>
      </div>

      {availability.status !== "idle" && !errors.checkIn && !errors.checkOut && (
        <div
          aria-live="polite"
          className={cn(
            "flex items-start gap-2.5 border px-3.5 py-2.5 text-[13px] leading-snug",
            availability.status === "conflict"
              ? "border-brass/40 bg-brass/[0.07] text-brass-deep"
              : "border-sand bg-linen/70 text-stone",
          )}
        >
          {availability.status === "checking" ? (
            <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin" />
          ) : availability.status === "clear" ? (
            <CalendarCheck className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
          ) : (
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{availability.message}</span>
        </div>
      )}

      <div className="border-t border-sand pt-5">
        <p className="mb-4 text-[12px] font-bold uppercase tracking-[0.14em] text-charcoal">Your contact details</p>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="enquiry-name" className="mb-1.5 block text-sm font-semibold text-charcoal">
              Full name <span className="text-terracotta">*</span>
            </label>
            <input
              id="enquiry-name"
              type="text"
              autoComplete="name"
              placeholder="e.g. Your full name"
              className="field-input"
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? "err-name" : undefined}
              {...register("fullName")}
            />
            {fieldError("fullName") && (
              <p id="err-name" className="mt-1 text-[13px] text-terracotta">
                {fieldError("fullName")}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="enquiry-email" className="mb-1.5 block text-sm font-semibold text-charcoal">
              Email address <span className="text-terracotta">*</span>
            </label>
            <input
              id="enquiry-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="field-input"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "err-email" : undefined}
              {...register("email")}
            />
            {fieldError("email") && (
              <p id="err-email" className="mt-1 text-[13px] text-terracotta">
                {fieldError("email")}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="enquiry-phone" className="mb-1.5 block text-sm font-semibold text-charcoal">
              Phone / WhatsApp <span className="text-terracotta">*</span>
            </label>
            <input
              id="enquiry-phone"
              type="tel"
              autoComplete="tel"
              placeholder="Include country code, e.g. +260 …"
              className="field-input"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "err-phone" : undefined}
              {...register("phone")}
            />
            {fieldError("phone") && (
              <p id="err-phone" className="mt-1 text-[13px] text-terracotta">
                {fieldError("phone")}
              </p>
            )}
          </div>

          <fieldset className="sm:col-span-2">
            <legend className="mb-2 text-sm font-semibold text-charcoal">
              Preferred way to hear from us <span className="text-terracotta">*</span>
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: "whatsapp", label: "WhatsApp" },
                  { value: "phone", label: "Phone call" },
                  { value: "email", label: "Email" },
                ] as const
              ).map((option) => (
                <label
                  key={option.value}
                  className={cn(
                    "flex min-h-[44px] cursor-pointer items-center justify-center gap-2 border px-3 py-2 text-[13px] font-semibold transition-colors",
                    watchedContact === option.value
                      ? "border-forest bg-forest text-ivory"
                      : "border-sand-deep bg-white text-charcoal hover:border-charcoal/40",
                  )}
                >
                  <input
                    type="radio"
                    value={option.value}
                    className="sr-only"
                    {...register("preferredContact")}
                  />
                  {option.label}
                </label>
              ))}
            </div>
            {fieldError("preferredContact") && (
              <p className="mt-1 text-[13px] text-terracotta">{fieldError("preferredContact")}</p>
            )}
          </fieldset>

          <div className="sm:col-span-2">
            <label htmlFor="enquiry-message" className="mb-1.5 block text-sm font-semibold text-charcoal">
              Anything we should know? <span className="font-normal text-stone">(optional)</span>
            </label>
            <textarea
              id="enquiry-message"
              rows={4}
              maxLength={1500}
              placeholder="Estimated arrival time, purpose of stay, children in your group, or any questions…"
              className="field-input resize-y"
              aria-invalid={Boolean(errors.message)}
              {...register("message")}
            />
            {fieldError("message") && <p className="mt-1 text-[13px] text-terracotta">{fieldError("message")}</p>}
          </div>
        </div>
      </div>

      <div className="border border-sand bg-linen/60 p-4">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4 shrink-0 accent-[#1e2e26]"
            aria-invalid={Boolean(errors.consent)}
            aria-describedby="enquiry-disclaimer err-consent"
            {...register("consent")}
          />
          <span className="text-[13px] leading-relaxed text-charcoal/90">
            I understand this is a <strong>booking enquiry, not a confirmed reservation</strong>, and
            consent to T &amp; M Apartments contacting me about my stay.
          </span>
        </label>
        {fieldError("consent") && (
          <p id="err-consent" className="mt-2 text-[13px] text-terracotta">
            {fieldError("consent")}
          </p>
        )}
        <p id="enquiry-disclaimer" className="mt-3 text-[12px] leading-relaxed text-stone">
          {ENQUIRY_DISCLAIMER}
        </p>
      </div>

      {isStaticSite && staticHandoff && (
        <div
          ref={handoffRef}
          tabIndex={-1}
          role="status"
          className="border border-sage/35 border-l-2 border-l-sage bg-sage/[0.05] p-5 outline-none"
        >
          <p className="font-serif text-[1.5rem] font-semibold leading-snug text-charcoal">
            Your stay request is ready to send.
          </p>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-stone">
            {staticHandoff.whatsappUrl
              ? "Nothing has been transmitted yet — tap Send on WhatsApp below and press send in WhatsApp to deliver your request to our team."
              : staticHandoff.emailUrl
                ? "Nothing has been transmitted yet — open the pre-filled email draft below and press send to deliver your request to our team."
                : "Nothing has been transmitted yet because our direct WhatsApp and email lines have not been published on this preview. You can copy your validated request below to share once our contact lines go live."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {staticHandoff.whatsappUrl && (
              <a
                href={staticHandoff.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses({ variant: "whatsapp", size: "sm" })}
              >
                Send on WhatsApp <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
            {staticHandoff.emailUrl && (
              <a
                href={staticHandoff.emailUrl}
                className={buttonClasses({
                  variant: staticHandoff.whatsappUrl ? "secondary" : "primary",
                  size: "sm",
                })}
              >
                Send by Email <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(staticHandoff.summary);
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 2000);
                } catch {
                  setCopied(false);
                }
              }}
              className={buttonClasses({ variant: "secondary", size: "sm" })}
            >
              {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
              {copied ? "Copied" : "Copy enquiry details"}
            </button>
          </div>
          <pre className="mt-4 max-h-64 overflow-auto whitespace-pre-wrap border border-sand bg-white p-4 font-sans text-[12.5px] leading-relaxed text-charcoal/90">
            {staticHandoff.summary}
          </pre>
        </div>
      )}

      {!staticHandoff && (
        <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />{" "}
              {isStaticSite ? "Preparing your message…" : "Sending your enquiry…"}
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />{" "}
              {isStaticSite ? "Prepare Enquiry Message" : "Submit Booking Enquiry"}
            </>
          )}
        </Button>
      )}

      <p className="flex items-center justify-center gap-2 text-center text-[12px] text-stone">
        <LockKeyhole className="h-3.5 w-3.5" />
        {isStaticSite
          ? "Nothing is sent until you confirm in WhatsApp or your email app."
          : "Your details are used solely to respond to this enquiry."}
      </p>
      <p className="sr-only" aria-live="polite">
        {isSubmitting
          ? isStaticSite
            ? "Preparing your enquiry message, please wait."
            : "Submitting your enquiry, please wait."
          : ""}
      </p>
    </form>
  );
}
