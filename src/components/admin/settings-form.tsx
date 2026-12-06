"use client";

import { useActionState } from "react";
import { Info } from "lucide-react";
import { INITIAL_ACTION_STATE } from "@/lib/admin/action-types";
import { saveSettingsAction } from "@/lib/admin/actions";
import type { SiteSettings } from "@/lib/types";
import { ActionFeedback, FieldError, SubmitButton } from "./action-feedback";

export function SettingsForm({
  settings,
  missingItems,
}: {
  settings: SiteSettings;
  missingItems: string[];
}) {
  const [state, formAction] = useActionState(saveSettingsAction, INITIAL_ACTION_STATE);
  const err = (key: string) => state.fieldErrors?.[key];

  return (
    <form action={formAction} noValidate className="space-y-8">
      <ActionFeedback state={state} />

      {/* Contact channels */}
      <section className="border border-sand bg-white p-6 sm:p-7">
        <h2 className="font-serif text-2xl font-semibold text-charcoal">Contact channels</h2>
        <p className="mt-1 text-[13px] text-stone">
          Blank fields render clearly marked &quot;to be confirmed&quot; placeholders on the public site — never fake numbers.
        </p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="set-phone" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Phone number (with country code)
            </label>
            <input
              id="set-phone"
              name="phone"
              type="tel"
              defaultValue={settings.phone}
              className="field-input"
              placeholder="e.g. +260 …"
            />
            <FieldError message={err("phone")} />
          </div>
          <div>
            <label htmlFor="set-whatsapp" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              WhatsApp business number (with country code)
            </label>
            <input
              id="set-whatsapp"
              name="whatsapp"
              type="tel"
              defaultValue={settings.whatsapp}
              className="field-input"
              placeholder="e.g. +260 …"
            />
            <p className="mt-1 text-[12px] text-stone">Once added, all WhatsApp buttons open wa.me chats directly.</p>
            <FieldError message={err("whatsapp")} />
          </div>
          <div>
            <label htmlFor="set-email" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Public enquiry email
            </label>
            <input
              id="set-email"
              name="email"
              type="email"
              defaultValue={settings.email}
              className="field-input"
              placeholder="stay@yourdomain.com"
            />
            <FieldError message={err("email")} />
          </div>
          <div>
            <label htmlFor="set-response" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Response time note (optional)
            </label>
            <input
              id="set-response"
              name="responseTimeNote"
              defaultValue={settings.responseTimeNote}
              maxLength={120}
              className="field-input"
              placeholder="e.g. We typically reply within a few hours."
            />
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="border border-sand bg-white p-6 sm:p-7">
        <h2 className="font-serif text-2xl font-semibold text-charcoal">Location &amp; Google Maps</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="set-address" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Street address / area
            </label>
            <input id="set-address" name="addressLine" defaultValue={settings.addressLine} className="field-input" />
          </div>
          <div>
            <label htmlFor="set-city" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              City / region
            </label>
            <input id="set-city" name="cityRegion" defaultValue={settings.cityRegion} className="field-input" />
          </div>
          <div>
            <label htmlFor="set-country" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Country
            </label>
            <input id="set-country" name="country" defaultValue={settings.country} className="field-input" />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="set-embed" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Google Maps embed URL
            </label>
            <input
              id="set-embed"
              name="googleMapsEmbedUrl"
              type="url"
              defaultValue={settings.googleMapsEmbedUrl}
              className="field-input"
              placeholder="https://www.google.com/maps/embed?pb=..."
            />
            <p className="mt-1.5 flex items-start gap-1.5 text-[12px] text-stone">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              In Google Maps: Share → Embed a map → copy only the <code>src=&quot;...&quot;</code> URL from the iframe snippet.
            </p>
            <FieldError message={err("googleMapsEmbedUrl")} />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="set-directions" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Google Maps directions / share link
            </label>
            <input
              id="set-directions"
              name="googleMapsDirectionsUrl"
              type="url"
              defaultValue={settings.googleMapsDirectionsUrl}
              className="field-input"
              placeholder="https://maps.app.goo.gl/..."
            />
            <FieldError message={err("googleMapsDirectionsUrl")} />
          </div>
        </div>
      </section>

      {/* Stay times */}
      <section className="border border-sand bg-white p-6 sm:p-7">
        <h2 className="font-serif text-2xl font-semibold text-charcoal">Arrival &amp; departure</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="set-checkin" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Check-in time / window
            </label>
            <input
              id="set-checkin"
              name="checkInTime"
              defaultValue={settings.checkInTime}
              className="field-input"
              placeholder="e.g. From 14:00 (confirm before saving)"
            />
          </div>
          <div>
            <label htmlFor="set-checkout" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Check-out time
            </label>
            <input
              id="set-checkout"
              name="checkOutTime"
              defaultValue={settings.checkOutTime}
              className="field-input"
              placeholder="e.g. By 10:00 (confirm before saving)"
            />
          </div>
        </div>
      </section>

      {/* Website copy */}
      <section className="border border-sand bg-white p-6 sm:p-7">
        <h2 className="font-serif text-2xl font-semibold text-charcoal">Homepage &amp; introduction copy</h2>
        <div className="mt-5 space-y-5">
          <div>
            <label htmlFor="set-hero-title" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Hero headline
            </label>
            <input id="set-hero-title" name="heroTitle" required maxLength={140} defaultValue={settings.heroTitle} className="field-input" />
            <FieldError message={err("heroTitle")} />
          </div>
          <div>
            <label htmlFor="set-hero-subtitle" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Hero supporting text
            </label>
            <textarea id="set-hero-subtitle" name="heroSubtitle" required rows={2} maxLength={360} defaultValue={settings.heroSubtitle} className="field-input" />
            <FieldError message={err("heroSubtitle")} />
          </div>
          <div>
            <label htmlFor="set-about" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              About T &amp; M introduction
            </label>
            <textarea id="set-about" name="aboutIntro" required rows={3} maxLength={1200} defaultValue={settings.aboutIntro} className="field-input" />
            <FieldError message={err("aboutIntro")} />
          </div>
        </div>
      </section>

      {/* Preview mode */}
      <section className="border border-sand bg-white p-6 sm:p-7">
        <h2 className="font-serif text-2xl font-semibold text-charcoal">Pre-launch preview notice</h2>
        <label className="mt-4 flex cursor-pointer items-start gap-3 border border-sand bg-ivory p-4">
          <input
            type="checkbox"
            name="previewMode"
            value="true"
            defaultChecked={settings.previewMode}
            className="mt-1 h-4 w-4 shrink-0 accent-[#1e2e26]"
          />
          <span>
            <span className="block text-[14px] font-semibold text-charcoal">Show pre-launch placeholder banner</span>
            <span className="mt-1 block text-[13px] leading-relaxed text-stone">
              Displays a slim notice at the top of the public site explaining that placeholder
              photography and unconfirmed details are pending. Turn off only after replacing sample
              apartments and placeholder contact details.
            </span>
          </span>
        </label>
        {missingItems.length > 0 && (
          <p className="mt-3 text-[12.5px] text-brass-deep">
            Still pending before launch: {missingItems.join(" · ")}.
          </p>
        )}
      </section>

      <div className="sticky bottom-4 z-10 flex justify-end border border-sand bg-ivory/95 p-4 shadow-soft backdrop-blur">
        <SubmitButton pendingLabel="Saving settings…">Save Website Settings</SubmitButton>
      </div>
    </form>
  );
}
