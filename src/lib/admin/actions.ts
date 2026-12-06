"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { assertAdmin, UnauthorizedError } from "@/lib/auth/server";
import { getRepository } from "@/lib/db";
import { deleteStoredImage, validateAndStoreImage } from "@/lib/storage";
import {
  apartmentSchema,
  availabilityBlockSchema,
  enquiryStatusUpdateSchema,
  imageMetadataSchema,
  siteSettingsSchema,
} from "@/lib/validation/admin";
import { flattenFieldErrors } from "@/lib/validation/enquiry";
import { sanitizeExternalMapUrl, sanitizeGoogleMapsEmbedUrl, slugify } from "@/lib/utils";
import type { AdminActionState } from "./action-types";

function handleError(error: unknown): AdminActionState {
  if (error instanceof UnauthorizedError) {
    return { ok: false, message: error.message };
  }
  console.error("[admin-action]", error);
  return {
    ok: false,
    message: error instanceof Error ? error.message : "Something went wrong. Please try again.",
  };
}

function revalidatePublicContent(slug?: string) {
  revalidatePath("/", "layout");
  revalidatePath("/accommodation");
  if (slug) revalidatePath(`/accommodation/${slug}`);
  revalidatePath("/gallery");
  revalidatePath("/sitemap.xml");
}

function str(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

// ---------------------------------------------------------------------------
// Apartments
// ---------------------------------------------------------------------------
export async function saveApartmentAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  let createdId: string | null = null;
  try {
    await assertAdmin();
    const rawName = str(formData, "name");
    const rawSlug = str(formData, "slug").trim() || slugify(rawName);
    const parsed = apartmentSchema.safeParse({
      id: str(formData, "id") || undefined,
      name: rawName,
      slug: rawSlug,
      tagline: str(formData, "tagline"),
      summary: str(formData, "summary"),
      description: str(formData, "description"),
      maxGuests: str(formData, "maxGuests"),
      bedrooms: str(formData, "bedrooms"),
      beds: str(formData, "beds"),
      bathrooms: str(formData, "bathrooms"),
      floorAreaSqm: str(formData, "floorAreaSqm"),
      nightlyRate: str(formData, "nightlyRate"),
      currency: str(formData, "currency") || "ZMW",
      amenities: formData.getAll("amenities").map(String),
      features: str(formData, "features"),
      idealFor: str(formData, "idealFor"),
      isFeatured: formData.get("isFeatured"),
      isPublished: formData.get("isPublished"),
      isPlaceholder: formData.get("isPlaceholder"),
      sortOrder: str(formData, "sortOrder") || "0",
    });

    if (!parsed.success) {
      return {
        ok: false,
        message: "Please review the highlighted fields.",
        fieldErrors: flattenFieldErrors(parsed.error),
      };
    }

    const input = parsed.data;
    const repo = await getRepository();
    if (await repo.isSlugTaken(input.slug, input.id)) {
      return {
        ok: false,
        message: "Another apartment already uses this URL slug.",
        fieldErrors: { slug: "Choose a unique slug." },
      };
    }

    if (input.id) {
      const existing = await repo.getApartmentById(input.id);
      if (!existing) return { ok: false, message: "Apartment not found." };
      const updated = await repo.updateApartment(input.id, input);
      revalidatePublicContent(existing.slug);
      revalidatePublicContent(updated.slug);
      revalidatePath(`/admin/apartments/${updated.id}`);
      return { ok: true, message: "Apartment updated successfully." };
    }

    const created = await repo.createApartment(input);
    createdId = created.id;
    revalidatePublicContent(created.slug);
    revalidatePath("/admin/apartments");
  } catch (error) {
    return handleError(error);
  }

  if (createdId) redirect(`/admin/apartments/${createdId}?created=1`);
  return { ok: false, message: "Apartment could not be created." };
}

export async function deleteApartmentAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = str(formData, "id");
  if (!id) return;
  const repo = await getRepository();
  const apartment = await repo.getApartmentById(id);
  // Detach apartment images into general property gallery rather than deleting files silently.
  if (apartment) {
    for (const img of apartment.images) {
      await repo.updateImage(img.id, { apartmentId: null, isCover: false });
    }
  }
  await repo.deleteApartment(id);
  revalidatePublicContent(apartment?.slug);
  revalidatePath("/admin/apartments");
  redirect("/admin/apartments");
}

// ---------------------------------------------------------------------------
// Enquiries
// ---------------------------------------------------------------------------
export async function updateEnquiryAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    await assertAdmin();
    const parsed = enquiryStatusUpdateSchema.safeParse({
      enquiryId: str(formData, "enquiryId"),
      status: str(formData, "status"),
      internalNotes: str(formData, "internalNotes") || null,
    });
    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid update." };
    }
    const repo = await getRepository();
    const updated = await repo.updateEnquiry(
      parsed.data.enquiryId,
      parsed.data.status,
      parsed.data.internalNotes ?? null,
    );
    if (!updated) return { ok: false, message: "Enquiry not found." };
    revalidatePath("/admin");
    revalidatePath("/admin/enquiries");
    revalidatePath(`/admin/enquiries/${updated.id}`);
    return {
      ok: true,
      message: `Enquiry ${updated.reference} updated to "${updated.status.replace("_", " ")}".`,
    };
  } catch (error) {
    return handleError(error);
  }
}

// ---------------------------------------------------------------------------
// Availability blocks
// ---------------------------------------------------------------------------
export async function addAvailabilityBlockAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    await assertAdmin();
    const parsed = availabilityBlockSchema.safeParse({
      apartmentId: str(formData, "apartmentId"),
      startDate: str(formData, "startDate"),
      endDate: str(formData, "endDate"),
      reason: str(formData, "reason"),
    });
    if (!parsed.success) {
      return {
        ok: false,
        message: "Please review the blocked date range.",
        fieldErrors: flattenFieldErrors(parsed.error),
      };
    }
    const repo = await getRepository();
    const existing = await repo.listAvailabilityBlocks(parsed.data.apartmentId);
    const overlaps = existing.some(
      (b) => b.startDate < parsed.data.endDate && b.endDate > parsed.data.startDate,
    );
    if (overlaps) {
      return {
        ok: false,
        message: "This range overlaps an existing blocked period for that apartment. Remove or adjust the existing block first.",
      };
    }
    await repo.addAvailabilityBlock(parsed.data);
    revalidatePath("/admin/availability");
    return { ok: true, message: "Unavailable period added. Guests will see an advisory note for these dates." };
  } catch (error) {
    return handleError(error);
  }
}

export async function deleteAvailabilityBlockAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = str(formData, "id");
  if (!id) return;
  const repo = await getRepository();
  await repo.deleteAvailabilityBlock(id);
  revalidatePath("/admin/availability");
}

// ---------------------------------------------------------------------------
// Images
// ---------------------------------------------------------------------------
export async function uploadImageAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    await assertAdmin();
    const file = formData.get("image");
    if (!(file instanceof File) || file.size === 0) {
      return { ok: false, message: "Choose a JPG, PNG, WebP or AVIF image to upload (max 8 MB)." };
    }
    const apartmentIdRaw = str(formData, "apartmentId");
    const meta = imageMetadataSchema.safeParse({
      alt: str(formData, "alt"),
      category: str(formData, "category"),
      apartmentId: apartmentIdRaw || null,
      isCover: formData.get("isCover"),
      isPlaceholder: formData.get("isPlaceholder"),
    });
    if (!meta.success) {
      return {
        ok: false,
        message: "Please review the image details.",
        fieldErrors: flattenFieldErrors(meta.error),
      };
    }
    const repo = await getRepository();
    if (meta.data.apartmentId) {
      const apt = await repo.getApartmentById(meta.data.apartmentId);
      if (!apt) return { ok: false, message: "Selected apartment was not found." };
    }
    const stored = await validateAndStoreImage(file);
    try {
      await repo.addImage({
        apartmentId: meta.data.apartmentId ?? null,
        url: stored.url,
        alt: meta.data.alt,
        category: meta.data.category,
        isCover: meta.data.isCover,
        isPlaceholder: meta.data.isPlaceholder,
      });
    } catch (err) {
      await deleteStoredImage(stored.url);
      throw err;
    }
    revalidatePublicContent();
    revalidatePath("/admin/media");
    return { ok: true, message: "Photograph uploaded and added to the gallery." };
  } catch (error) {
    return handleError(error);
  }
}

export async function updateImageAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    await assertAdmin();
    const id = str(formData, "id");
    const apartmentIdRaw = str(formData, "apartmentId");
    const parsed = imageMetadataSchema.safeParse({
      alt: str(formData, "alt"),
      category: str(formData, "category"),
      apartmentId: apartmentIdRaw || null,
      isCover: formData.get("isCover"),
      isPlaceholder: formData.get("isPlaceholder"),
    });
    if (!id || !parsed.success) {
      return {
        ok: false,
        message: "Provide a descriptive alt text (at least 3 characters).",
      };
    }
    const repo = await getRepository();
    await repo.updateImage(id, {
      alt: parsed.data.alt,
      category: parsed.data.category,
      apartmentId: parsed.data.apartmentId ?? null,
      isCover: parsed.data.isCover,
      isPlaceholder: parsed.data.isPlaceholder,
      sortOrder: Number(str(formData, "sortOrder") || 0),
    });
    revalidatePublicContent();
    revalidatePath("/admin/media");
    return { ok: true, message: "Image details saved." };
  } catch (error) {
    return handleError(error);
  }
}

export async function deleteImageAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = str(formData, "id");
  if (!id) return;
  const repo = await getRepository();
  const deleted = await repo.deleteImage(id);
  if (deleted) await deleteStoredImage(deleted.url);
  revalidatePublicContent();
  revalidatePath("/admin/media");
}

// ---------------------------------------------------------------------------
// Site settings
// ---------------------------------------------------------------------------
export async function saveSettingsAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    await assertAdmin();
    const parsed = siteSettingsSchema.safeParse({
      phone: str(formData, "phone"),
      whatsapp: str(formData, "whatsapp"),
      email: str(formData, "email"),
      addressLine: str(formData, "addressLine"),
      cityRegion: str(formData, "cityRegion"),
      country: str(formData, "country"),
      googleMapsEmbedUrl: str(formData, "googleMapsEmbedUrl"),
      googleMapsDirectionsUrl: str(formData, "googleMapsDirectionsUrl"),
      checkInTime: str(formData, "checkInTime"),
      checkOutTime: str(formData, "checkOutTime"),
      heroTitle: str(formData, "heroTitle"),
      heroSubtitle: str(formData, "heroSubtitle"),
      aboutIntro: str(formData, "aboutIntro"),
      responseTimeNote: str(formData, "responseTimeNote"),
      previewMode: formData.get("previewMode"),
    });
    if (!parsed.success) {
      return {
        ok: false,
        message: "Please review the highlighted settings.",
        fieldErrors: flattenFieldErrors(parsed.error),
      };
    }
    const data = {
      ...parsed.data,
      googleMapsEmbedUrl: sanitizeGoogleMapsEmbedUrl(parsed.data.googleMapsEmbedUrl),
      googleMapsDirectionsUrl: sanitizeExternalMapUrl(parsed.data.googleMapsDirectionsUrl),
    };
    const repo = await getRepository();
    await repo.updateSettings(data);
    revalidatePublicContent();
    revalidatePath("/about");
    revalidatePath("/contact");
    revalidatePath("/enquire");
    revalidatePath("/admin/settings");
    return { ok: true, message: "Website content and contact settings saved." };
  } catch (error) {
    return handleError(error);
  }
}
