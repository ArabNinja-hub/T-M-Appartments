import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { ApartmentForm } from "@/components/admin/apartment-form";

export const metadata = { title: "New Apartment" };

export default function NewApartmentPage() {
  return (
    <div className="max-w-5xl">
      <Link
        href="/admin/apartments"
        className="mb-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-stone hover:text-charcoal"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All apartments
      </Link>
      <AdminPageHeader
        title="Add an apartment"
        description="New listings start unpublished with sample status checked until you confirm the real details and add photographs."
      />
      <ApartmentForm />
    </div>
  );
}
