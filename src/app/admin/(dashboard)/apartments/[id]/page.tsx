import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Images } from "lucide-react";
import { deleteApartmentAction } from "@/lib/admin/actions";
import { getRepository } from "@/lib/db";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { ApartmentForm } from "@/components/admin/apartment-form";
import { ConfirmDeleteForm } from "@/components/admin/confirm-delete-form";
import { ButtonLink } from "@/components/ui/button";

export const metadata = { title: "Edit Apartment" };

export default async function EditApartmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  const repo = await getRepository();
  const apartment = await repo.getApartmentById(id);
  if (!apartment) notFound();

  return (
    <div className="max-w-5xl">
      <Link
        href="/admin/apartments"
        className="mb-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-stone hover:text-charcoal"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All apartments
      </Link>

      {created === "1" && (
        <div role="status" className="mb-6 flex items-start gap-2.5 border border-sage/30 bg-sage/[0.07] px-4 py-3 text-[13.5px] text-sage">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          Apartment created. Next, assign real photographs below and publish when details are confirmed.
        </div>
      )}

      <AdminPageHeader
        title={apartment.name}
        description={`/${apartment.slug} · ${apartment.images.length} assigned ${apartment.images.length === 1 ? "photo" : "photos"}`}
        action={
          <div className="flex flex-wrap gap-2">
            <ButtonLink href={`/admin/media?apartment=${apartment.id}`} variant="secondary" size="sm">
              <Images className="h-4 w-4" /> Manage photos
            </ButtonLink>
            {apartment.isPublished && (
              <ButtonLink href={`/accommodation/${apartment.slug}`} variant="secondary" size="sm" external>
                View live <ArrowUpRight className="h-3.5 w-3.5" />
              </ButtonLink>
            )}
          </div>
        }
      />

      <ApartmentForm apartment={apartment} />

      <section aria-labelledby="danger-zone" className="mt-10 border border-terracotta/25 bg-white p-6">
        <h2 id="danger-zone" className="font-serif text-xl font-semibold text-terracotta">Delete apartment</h2>
        <p className="mt-1 max-w-2xl text-[13px] text-stone">
          Permanently removes this listing and its blocked dates. Past enquiries keep their apartment
          name snapshot; assigned photographs are moved to the general gallery rather than deleted.
        </p>
        <ConfirmDeleteForm
          action={deleteApartmentAction}
          hiddenFields={{ id: apartment.id }}
          confirmMessage={`Delete "${apartment.name}"? This cannot be undone.`}
          label="Delete Apartment"
          className="mt-4"
        />
      </section>
    </div>
  );
}
