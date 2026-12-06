import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Pencil, Plus, Users } from "lucide-react";
import { getRepository } from "@/lib/db";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = { title: "Apartments" };

export default async function AdminApartmentsPage() {
  const repo = await getRepository();
  const apartments = await repo.listApartments({ includeUnpublished: true });

  return (
    <div>
      <AdminPageHeader
        title="Apartments"
        description="Create and edit apartment listings, capacities, amenities and optional nightly rates."
        action={
          <ButtonLink href="/admin/apartments/new" size="sm">
            <Plus className="h-4 w-4" /> Add Apartment
          </ButtonLink>
        }
      />

      {apartments.length === 0 ? (
        <div className="border border-sand bg-white px-6 py-16 text-center">
          <h2 className="font-serif text-2xl font-medium text-charcoal">No apartments yet</h2>
          <p className="mt-2 text-sm text-stone">Create your first apartment listing to start accepting enquiries.</p>
          <div className="mt-5">
            <ButtonLink href="/admin/apartments/new" size="sm">Create Apartment</ButtonLink>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {apartments.map((apt) => {
            const cover = apt.images[0];
            return (
              <article key={apt.id} className="flex flex-col border border-sand bg-white">
                <div className="relative aspect-[16/10] bg-linen">
                  {cover ? (
                    <Image src={cover.url} alt={cover.alt} fill sizes="400px" className="object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[12.5px] text-stone">
                      No cover photo yet
                    </div>
                  )}
                  <div className="absolute left-3 top-3 flex gap-2">
                    <span
                      className={cn(
                        "px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.1em]",
                        apt.isPublished ? "bg-sage text-white" : "bg-charcoal/80 text-white",
                      )}
                    >
                      {apt.isPublished ? "Published" : "Draft"}
                    </span>
                    {apt.isPlaceholder && (
                      <span className="bg-[#fbf3df] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.1em] text-brass-deep">
                        Sample
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-serif text-2xl font-semibold leading-snug text-charcoal">{apt.name}</h2>
                  <p className="mt-1 flex items-center gap-3 text-[12.5px] text-stone">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> Max {apt.maxGuests}
                    </span>
                    <span>·</span>
                    <span>{apt.bedrooms} bed · {apt.bathrooms} bath</span>
                  </p>
                  <p className="mt-2 text-[13px] font-semibold text-charcoal">
                    {apt.nightlyRate !== null
                      ? `${apt.currency} ${apt.nightlyRate.toLocaleString()} / night`
                      : "Price on enquiry"}
                  </p>
                  <p className="mt-1 text-[12px] text-stone">{apt.images.length} photos assigned</p>
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-sand pt-4">
                    <Link
                      href={`/admin/apartments/${apt.id}`}
                      className="inline-flex min-h-[38px] items-center gap-1.5 border border-forest px-3.5 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.12em] text-forest hover:bg-forest hover:text-ivory"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit listing
                    </Link>
                    {apt.isPublished && (
                      <Link
                        href={`/accommodation/${apt.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-[12px] font-semibold text-stone hover:text-charcoal"
                      >
                        View live <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
