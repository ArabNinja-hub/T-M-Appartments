"use client";

import { useActionState, useState } from "react";
import { AMENITY_CATALOG } from "@/config/amenities";
import { INITIAL_ACTION_STATE } from "@/lib/admin/action-types";
import { saveApartmentAction } from "@/lib/admin/actions";
import type { Apartment } from "@/lib/types";
import { cn, slugify } from "@/lib/utils";
import { ActionFeedback, FieldError, SubmitButton } from "./action-feedback";

export function ApartmentForm({ apartment }: { apartment?: Apartment }) {
  const [state, formAction] = useActionState(saveApartmentAction, INITIAL_ACTION_STATE);
  const [name, setName] = useState(apartment?.name ?? "");
  const [slug, setSlug] = useState(apartment?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(apartment?.slug));
  const errors = state.fieldErrors ?? {};

  const err = (key: string) => errors[key];

  return (
    <form action={formAction} noValidate className="space-y-8">
      {apartment && <input type="hidden" name="id" value={apartment.id} />}
      <ActionFeedback state={state} />

      {/* Basic details */}
      <section className="border border-sand bg-white p-6 sm:p-7">
        <h2 className="font-serif text-2xl font-semibold text-charcoal">Listing details</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="apt-name" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Apartment name <span className="text-terracotta">*</span>
            </label>
            <input
              id="apt-name"
              name="name"
              required
              maxLength={100}
              value={name}
              onChange={(e) => {
                const next = e.target.value;
                setName(next);
                if (!slugTouched) setSlug(slugify(next));
              }}
              className="field-input"
              placeholder="e.g. Deluxe One-Bedroom Apartment"
            />
            <FieldError message={err("name")} />
          </div>
          <div>
            <label htmlFor="apt-slug" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              URL slug <span className="text-terracotta">*</span>
            </label>
            <div className="flex items-center">
              <span className="hidden h-[46px] items-center border border-r-0 border-sand-deep bg-linen px-3 text-[13px] text-stone sm:inline-flex">
                /accommodation/
              </span>
              <input
                id="apt-slug"
                name="slug"
                required
                maxLength={80}
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                className="field-input"
                placeholder="deluxe-one-bedroom"
              />
            </div>
            <FieldError message={err("slug")} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="apt-tagline" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Eyebrow / tagline
            </label>
            <input
              id="apt-tagline"
              name="tagline"
              maxLength={140}
              defaultValue={apartment?.tagline ?? ""}
              className="field-input"
              placeholder="e.g. Ideal for solo travellers & couples"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="apt-summary" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Short summary <span className="text-terracotta">*</span>
            </label>
            <textarea
              id="apt-summary"
              name="summary"
              required
              rows={2}
              maxLength={320}
              defaultValue={apartment?.summary ?? ""}
              className="field-input resize-y"
              placeholder="Shown on listing cards and search results (10–320 characters)."
            />
            <FieldError message={err("summary")} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="apt-description" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Full description <span className="text-terracotta">*</span>
            </label>
            <textarea
              id="apt-description"
              name="description"
              required
              rows={7}
              maxLength={5000}
              defaultValue={apartment?.description ?? ""}
              className="field-input resize-y"
              placeholder="Describe the layout, atmosphere and what guests can expect. Separate paragraphs with a blank line."
            />
            <FieldError message={err("description")} />
          </div>
        </div>
      </section>

      {/* Capacity & pricing */}
      <section className="border border-sand bg-white p-6 sm:p-7">
        <h2 className="font-serif text-2xl font-semibold text-charcoal">Capacity, layout &amp; pricing</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="apt-guests" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Max guests <span className="text-terracotta">*</span>
            </label>
            <input
              id="apt-guests"
              name="maxGuests"
              type="number"
              min={1}
              max={20}
              required
              defaultValue={apartment?.maxGuests ?? 2}
              className="field-input"
            />
            <FieldError message={err("maxGuests")} />
          </div>
          <div>
            <label htmlFor="apt-bedrooms" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Bedrooms <span className="text-terracotta">*</span>
            </label>
            <input
              id="apt-bedrooms"
              name="bedrooms"
              type="number"
              min={0}
              max={15}
              required
              defaultValue={apartment?.bedrooms ?? 1}
              className="field-input"
            />
            <FieldError message={err("bedrooms")} />
          </div>
          <div>
            <label htmlFor="apt-bathrooms" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Bathrooms <span className="text-terracotta">*</span>
            </label>
            <input
              id="apt-bathrooms"
              name="bathrooms"
              type="number"
              min={1}
              max={15}
              required
              defaultValue={apartment?.bathrooms ?? 1}
              className="field-input"
            />
            <FieldError message={err("bathrooms")} />
          </div>
          <div>
            <label htmlFor="apt-beds" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Bed configuration <span className="text-terracotta">*</span>
            </label>
            <input
              id="apt-beds"
              name="beds"
              required
              maxLength={120}
              defaultValue={apartment?.beds ?? ""}
              className="field-input"
              placeholder="e.g. 1 queen bed"
            />
            <FieldError message={err("beds")} />
          </div>
          <div>
            <label htmlFor="apt-area" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Floor area (m²) <span className="font-normal text-stone">(optional)</span>
            </label>
            <input
              id="apt-area"
              name="floorAreaSqm"
              type="number"
              min={1}
              step="0.1"
              defaultValue={apartment?.floorAreaSqm ?? ""}
              className="field-input"
              placeholder="Leave blank if unconfirmed"
            />
            <FieldError message={err("floorAreaSqm")} />
          </div>
          <div>
            <label htmlFor="apt-sort" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Display order
            </label>
            <input
              id="apt-sort"
              name="sortOrder"
              type="number"
              min={0}
              max={9999}
              defaultValue={apartment?.sortOrder ?? 10}
              className="field-input"
            />
          </div>
          <div>
            <label htmlFor="apt-rate" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Nightly rate <span className="font-normal text-stone">(optional)</span>
            </label>
            <input
              id="apt-rate"
              name="nightlyRate"
              type="number"
              min={0}
              step="0.01"
              defaultValue={apartment?.nightlyRate ?? ""}
              className="field-input"
              placeholder="Blank = Price on enquiry"
            />
            <FieldError message={err("nightlyRate")} />
          </div>
          <div>
            <label htmlFor="apt-currency" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Currency code
            </label>
            <input
              id="apt-currency"
              name="currency"
              maxLength={3}
              defaultValue={apartment?.currency ?? "ZMW"}
              className="field-input uppercase"
              placeholder="ZMW"
            />
            <FieldError message={err("currency")} />
          </div>
        </div>
        <p className="mt-3 text-[12.5px] text-stone">
          Leave nightly rate blank to display &quot;Price on enquiry&quot;. Only enter rates you have confirmed.
        </p>
      </section>

      {/* Amenities & features */}
      <section className="border border-sand bg-white p-6 sm:p-7">
        <h2 className="font-serif text-2xl font-semibold text-charcoal">Amenities &amp; highlights</h2>
        <fieldset className="mt-5">
          <legend className="mb-3 text-[13px] font-semibold text-charcoal">
            Included amenities (select only what this apartment actually offers)
          </legend>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {AMENITY_CATALOG.map(({ key, label }) => (
              <label
                key={key}
                className="flex cursor-pointer items-center gap-2.5 border border-sand bg-ivory px-3 py-2.5 text-[13px] text-charcoal hover:border-sand-deep"
              >
                <input
                  type="checkbox"
                  name="amenities"
                  value={key}
                  defaultChecked={apartment?.amenities.includes(key) ?? false}
                  className="h-4 w-4 accent-[#1e2e26]"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="apt-features" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Apartment features <span className="font-normal text-stone">(one per line)</span>
            </label>
            <textarea
              id="apt-features"
              name="features"
              rows={5}
              defaultValue={apartment?.features.join("\n") ?? ""}
              className="field-input resize-y"
              placeholder={"Separate bedroom and living area\nPrivate balcony"}
            />
          </div>
          <div>
            <label htmlFor="apt-ideal" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
              Ideal for <span className="font-normal text-stone">(one per line)</span>
            </label>
            <textarea
              id="apt-idealFor"
              name="idealFor"
              rows={5}
              defaultValue={apartment?.idealFor.join("\n") ?? ""}
              className="field-input resize-y"
              placeholder={"Business trips\nCouples"}
            />
          </div>
        </div>
      </section>

      {/* Publishing */}
      <section className="border border-sand bg-white p-6 sm:p-7">
        <h2 className="font-serif text-2xl font-semibold text-charcoal">Visibility &amp; confirmation</h2>
        <div className="mt-4 space-y-3">
          <Toggle
            name="isPublished"
            defaultChecked={apartment?.isPublished ?? false}
            label="Published on website"
            description="When off, this listing is hidden from public pages and search engines."
          />
          <Toggle
            name="isFeatured"
            defaultChecked={apartment?.isFeatured ?? false}
            label="Feature on homepage"
            description="Show this apartment in the homepage featured accommodation section."
          />
          <Toggle
            name="isPlaceholder"
            defaultChecked={apartment?.isPlaceholder ?? true}
            label="Mark as sample / placeholder details"
            description="Keep checked until specifications and amenities are verified with the property."
          />
        </div>
      </section>

      <div className="sticky bottom-4 z-10 flex items-center justify-end gap-3 border border-sand bg-ivory/95 p-4 shadow-soft backdrop-blur">
        <SubmitButton pendingLabel="Saving apartment…">
          {apartment ? "Save Apartment Changes" : "Create Apartment"}
        </SubmitButton>
      </div>
    </form>
  );
}

function Toggle({
  name,
  label,
  description,
  defaultChecked,
}: {
  name: string;
  label: string;
  description: string;
  defaultChecked: boolean;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 border border-sand bg-ivory p-4 hover:border-sand-deep",
      )}
    >
      <input
        type="checkbox"
        name={name}
        value="true"
        defaultChecked={defaultChecked}
        className="mt-1 h-4 w-4 shrink-0 accent-[#1e2e26]"
      />
      <span>
        <span className="block text-[14px] font-semibold text-charcoal">{label}</span>
        <span className="mt-0.5 block text-[12.5px] text-stone">{description}</span>
      </span>
    </label>
  );
}
