"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { ImagePlus, Star } from "lucide-react";
import { INITIAL_ACTION_STATE, type AdminActionState } from "@/lib/admin/action-types";
import {
  deleteImageAction,
  updateImageAction,
  uploadImageAction,
} from "@/lib/admin/actions";
import {
  GALLERY_CATEGORY_LABELS,
  type Apartment,
  type GalleryCategory,
  type PropertyImage,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { ActionFeedback, FieldError, SubmitButton } from "./action-feedback";
import { ConfirmDeleteForm } from "./confirm-delete-form";

const CATEGORIES = Object.entries(GALLERY_CATEGORY_LABELS) as Array<[GalleryCategory, string]>;

export function ImageUploadForm({
  apartments,
  initialApartmentId = "",
}: {
  apartments: Apartment[];
  initialApartmentId?: string;
}) {
  const [state, formAction] = useActionState(uploadImageAction, INITIAL_ACTION_STATE);
  const [fileName, setFileName] = useState("");
  const [lastState, setLastState] = useState(state);

  // Render-time state adjustment (React-recommended alternative to setState in effects).
  if (state !== lastState) {
    setLastState(state);
    if (state.ok) setFileName("");
  }

  return (
    <form
      key={state.ok && state.message ? `reset-${state.message}` : "upload-initial"}
      action={formAction}
      className="space-y-5 border border-sand bg-white p-6"
    >
      <h2 className="font-serif text-2xl font-semibold text-charcoal">Upload a photograph</h2>
      <ActionFeedback state={state} />

      <div>
        <label htmlFor="upload-image" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
          Image file <span className="text-terracotta">*</span>
        </label>
        <label
          htmlFor="upload-image"
          className="flex min-h-[110px] cursor-pointer flex-col items-center justify-center border border-dashed border-sand-deep bg-ivory px-4 py-6 text-center hover:border-brass"
        >
          <ImagePlus className="h-6 w-6 text-brass-deep" />
          <span className="mt-2 text-[13.5px] font-semibold text-charcoal">
            {fileName || "Choose a JPG, PNG, WebP or AVIF photo"}
          </span>
          <span className="mt-0.5 text-[12px] text-stone">Maximum 8 MB · landscape photos work best</span>
        </label>
        <input
          id="upload-image"
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          required
          onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
          className="sr-only"
        />
      </div>

      <div>
        <label htmlFor="upload-alt" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
          Alt text description <span className="text-terracotta">*</span>
        </label>
        <input
          id="upload-alt"
          name="alt"
          required
          maxLength={200}
          className="field-input"
          placeholder="e.g. One-bedroom apartment lounge with sofa and dining table"
        />
        <FieldError message={state.fieldErrors?.alt} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="upload-category" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
            Category
          </label>
          <select id="upload-category" name="category" defaultValue="living" className="field-input">
            {CATEGORIES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="upload-apartment" className="mb-1.5 block text-[13px] font-semibold text-charcoal">
            Assign to apartment
          </label>
          <select
            id="upload-apartment"
            name="apartmentId"
            defaultValue={initialApartmentId}
            className="field-input"
          >
            <option value="">General property gallery only</option>
            {apartments.map((apt) => (
              <option key={apt.id} value={apt.id}>
                {apt.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label className="flex items-center gap-2.5 text-[13px] text-charcoal">
          <input type="checkbox" name="isCover" value="true" className="h-4 w-4 accent-[#1e2e26]" />
          Set as apartment cover photo
        </label>
        <label className="flex items-center gap-2.5 text-[13px] text-charcoal">
          <input type="checkbox" name="isPlaceholder" value="true" className="h-4 w-4 accent-[#1e2e26]" />
          Mark as placeholder photo (check only if not a real property photo)
        </label>
      </div>

      <SubmitButton pendingLabel="Uploading…" className="w-full">
        Upload Photograph
      </SubmitButton>
    </form>
  );
}

function ImageEditCard({
  image,
  apartments,
}: {
  image: PropertyImage;
  apartments: Apartment[];
}) {
  const [state, formAction] = useActionState(updateImageAction, INITIAL_ACTION_STATE);
  const assignedName = apartments.find((a) => a.id === image.apartmentId)?.name;

  return (
    <article className="flex flex-col border border-sand bg-white">
      <div className="relative aspect-[4/3] bg-linen">
        <Image src={image.url} alt={image.alt} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {image.isCover && (
            <span className="inline-flex items-center gap-1 bg-forest px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-white">
              <Star className="h-3 w-3 fill-brass-light text-brass-light" /> Cover
            </span>
          )}
          {image.isPlaceholder && (
            <span className="bg-[#fbf3df] px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-brass-deep">
              Placeholder
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-brass-deep">
          {GALLERY_CATEGORY_LABELS[image.category]}
        </p>
        <p className="mt-1 text-[12.5px] font-semibold text-charcoal">
          {assignedName ?? "General property gallery"}
        </p>
        <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-snug text-stone">{image.alt}</p>

        <details className="mt-4 border-t border-sand pt-3">
          <summary className="cursor-pointer text-[12px] font-bold uppercase tracking-[0.12em] text-forest">
            Edit details
          </summary>
          <form action={formAction} className="mt-3 space-y-3">
            <input type="hidden" name="id" value={image.id} />
            <div aria-live="polite">
              <ImageActionMessage state={state} />
            </div>
            <div>
              <label htmlFor={`alt-${image.id}`} className="mb-1 block text-[12px] font-semibold text-charcoal">
                Alt text
              </label>
              <textarea
                id={`alt-${image.id}`}
                name="alt"
                rows={2}
                required
                defaultValue={image.alt}
                className="field-input text-[13px]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor={`cat-${image.id}`} className="mb-1 block text-[12px] font-semibold text-charcoal">
                  Category
                </label>
                <select id={`cat-${image.id}`} name="category" defaultValue={image.category} className="field-input text-[12.5px]">
                  {CATEGORIES.map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`ord-${image.id}`} className="mb-1 block text-[12px] font-semibold text-charcoal">
                  Order
                </label>
                <input
                  id={`ord-${image.id}`}
                  name="sortOrder"
                  type="number"
                  min={0}
                  defaultValue={image.sortOrder}
                  className="field-input text-[12.5px]"
                />
              </div>
            </div>
            <div>
              <label htmlFor={`apt-${image.id}`} className="mb-1 block text-[12px] font-semibold text-charcoal">
                Apartment
              </label>
              <select
                id={`apt-${image.id}`}
                name="apartmentId"
                defaultValue={image.apartmentId ?? ""}
                className="field-input text-[12.5px]"
              >
                <option value="">General gallery</option>
                {apartments.map((apt) => (
                  <option key={apt.id} value={apt.id}>{apt.name}</option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-2 text-[12.5px]">
              <input type="checkbox" name="isCover" value="true" defaultChecked={image.isCover} className="accent-[#1e2e26]" />
              Cover photo
            </label>
            <label className="flex items-center gap-2 text-[12.5px]">
              <input type="checkbox" name="isPlaceholder" value="true" defaultChecked={image.isPlaceholder} className="accent-[#1e2e26]" />
              Placeholder image
            </label>
            <SubmitButton pendingLabel="Saving…" className="w-full">Save Image</SubmitButton>
          </form>
          <ConfirmDeleteForm
            action={deleteImageAction}
            hiddenFields={{ id: image.id }}
            confirmMessage="Permanently delete this photograph from the gallery and storage?"
            label="Delete photo"
            className="mt-3"
          />
        </details>
      </div>
    </article>
  );
}

function ImageActionMessage({ state }: { state: AdminActionState }) {
  if (!state.message) return null;
  return (
    <p className={cn("text-[12px] font-medium", state.ok ? "text-sage" : "text-terracotta")}>
      {state.message}
    </p>
  );
}

export function ImageGrid({
  images,
  apartments,
}: {
  images: PropertyImage[];
  apartments: Apartment[];
}) {
  const [filter, setFilter] = useState<string>("all");
  const visible =
    filter === "all"
      ? images
      : filter === "general"
        ? images.filter((img) => !img.apartmentId)
        : images.filter((img) => img.apartmentId === filter);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <FilterButton active={filter === "all"} onClick={() => setFilter("all")} label={`All (${images.length})`} />
        <FilterButton
          active={filter === "general"}
          onClick={() => setFilter("general")}
          label="General gallery"
        />
        {apartments.map((apt) => (
          <FilterButton
            key={apt.id}
            active={filter === apt.id}
            onClick={() => setFilter(apt.id)}
            label={apt.name}
          />
        ))}
      </div>
      {visible.length === 0 ? (
        <p className="border border-sand bg-white px-5 py-10 text-center text-sm text-stone">
          No photographs in this group yet.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((image) => (
            <ImageEditCard key={image.id} image={image} apartments={apartments} />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "border px-3 py-1.5 text-[12px] font-semibold transition-colors",
        active ? "border-forest bg-forest text-ivory" : "border-sand-deep bg-white text-charcoal hover:border-charcoal",
      )}
    >
      {label}
    </button>
  );
}
