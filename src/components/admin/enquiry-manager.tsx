"use client";

import { useActionState, useState } from "react";
import { Check, Copy, Mail, MessageCircle } from "lucide-react";
import { INITIAL_ACTION_STATE } from "@/lib/admin/action-types";
import { updateEnquiryAction } from "@/lib/admin/actions";
import { ENQUIRY_STATUS_LABELS, type BookingEnquiry, type EnquiryStatus } from "@/lib/types";
import { formatDisplayDate, pluralize } from "@/lib/utils";
import { normalizeWhatsAppNumber } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { ActionFeedback, SubmitButton } from "./action-feedback";

function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || "there";
}

function quoteMessage(enquiry: BookingEnquiry): string {
  return [
    `Hello ${firstName(enquiry.fullName)},`,
    "",
    `Thank you for your booking enquiry ${enquiry.reference} with T & M Apartments.`,
    `Apartment: ${enquiry.apartmentName}`,
    `Dates: ${formatDisplayDate(enquiry.checkIn)} to ${formatDisplayDate(enquiry.checkOut)} (${enquiry.guests} ${pluralize(enquiry.guests, "guest")})`,
    "",
    "[Add availability confirmation and total quoted rate here]",
    "",
    "Please let us know if you would like to proceed so we can confirm your reservation.",
  ].join("\n");
}

export function GuestReplyPanel({ enquiry }: { enquiry: BookingEnquiry }) {
  const [copied, setCopied] = useState(false);
  const guestDigits = normalizeWhatsAppNumber(enquiry.phone);
  const message = quoteMessage(enquiry);
  const whatsappUrl = guestDigits
    ? `https://wa.me/${guestDigits}?text=${encodeURIComponent(message)}`
    : null;
  const mailtoUrl = `mailto:${encodeURIComponent(enquiry.email)}?subject=${encodeURIComponent(
    `Re: Your T & M Apartments enquiry ${enquiry.reference} — ${enquiry.apartmentName}`,
  )}&body=${encodeURIComponent(message)}`;

  const copyTemplate = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="border border-sand bg-white p-6">
      <h2 className="text-[12px] font-bold uppercase tracking-[0.14em] text-charcoal">Reply to guest</h2>
      <p className="mt-1.5 text-[13px] text-stone">
        Opens your WhatsApp or email app addressed to the guest with their enquiry details pre-filled.
      </p>
      <div className="mt-4 space-y-2.5">
        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[42px] items-center justify-center gap-2 bg-whatsapp px-4 py-2 text-[12px] font-bold uppercase tracking-[0.12em] text-white hover:bg-[#184c37]"
          >
            <WhatsAppIcon className="h-4 w-4" /> Reply on WhatsApp
          </a>
        ) : (
          <p className="border border-sand bg-linen px-3 py-2 text-[12px] text-stone">
            Guest phone needs an international country code for direct WhatsApp reply.
          </p>
        )}
        <a
          href={mailtoUrl}
          className="flex min-h-[42px] items-center justify-center gap-2 border border-forest px-4 py-2 text-[12px] font-bold uppercase tracking-[0.12em] text-forest hover:bg-forest hover:text-ivory"
        >
          <Mail className="h-4 w-4" /> Reply by Email
        </a>
        <button
          type="button"
          onClick={copyTemplate}
          className="flex min-h-[40px] w-full items-center justify-center gap-2 border border-sand-deep px-4 py-2 text-[12px] font-semibold text-charcoal hover:bg-linen"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-sage" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Reply template copied" : "Copy reply template"}
        </button>
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-[12px] font-semibold text-stone hover:text-charcoal">
          Preview template
        </summary>
        <pre className="mt-2 whitespace-pre-wrap border border-sand bg-linen/60 p-3 font-sans text-[12px] leading-relaxed text-charcoal/85">
          {message}
        </pre>
      </details>
      <p className="mt-3 flex items-start gap-1.5 text-[11.5px] text-stone">
        <MessageCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Only mark an enquiry &quot;Confirmed by host&quot; after availability and terms have been agreed with the guest.
      </p>
    </div>
  );
}

export function EnquiryStatusForm({ enquiry }: { enquiry: BookingEnquiry }) {
  const [state, formAction] = useActionState(updateEnquiryAction, INITIAL_ACTION_STATE);

  return (
    <form action={formAction} className="border border-sand bg-white p-6 space-y-4">
      <input type="hidden" name="enquiryId" value={enquiry.id} />
      <h2 className="text-[12px] font-bold uppercase tracking-[0.14em] text-charcoal">Status &amp; internal notes</h2>
      <ActionFeedback state={state} />

      <div>
        <label htmlFor="enquiry-status" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
          Enquiry status
        </label>
        <select
          id="enquiry-status"
          name="status"
          defaultValue={enquiry.status}
          className="field-input"
        >
          {(Object.keys(ENQUIRY_STATUS_LABELS) as EnquiryStatus[]).map((status) => (
            <option key={status} value={status}>
              {ENQUIRY_STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="internal-notes" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
          Internal notes <span className="font-normal text-stone">(never shown to guests)</span>
        </label>
        <textarea
          id="internal-notes"
          name="internalNotes"
          rows={5}
          maxLength={4000}
          defaultValue={enquiry.internalNotes ?? ""}
          placeholder="Quoted amount, discussed arrival time, calendar checked against direct bookings…"
          className="field-input resize-y"
        />
      </div>

      <SubmitButton className="w-full">Save Changes</SubmitButton>
    </form>
  );
}
