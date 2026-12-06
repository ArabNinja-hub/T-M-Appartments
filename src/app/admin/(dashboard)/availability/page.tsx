import { getRepository } from "@/lib/db";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { AvailabilityManager } from "@/components/admin/availability-manager";

export const metadata = { title: "Availability & Blocks" };

export default async function AdminAvailabilityPage() {
  const repo = await getRepository();
  const [apartments, blocks] = await Promise.all([
    repo.listApartments({ includeUnpublished: true }),
    repo.listAvailabilityBlocks(),
  ]);

  return (
    <div>
      <AdminPageHeader
        title="Availability & Rates"
        description="Manage host-marked unavailable periods and review public nightly rate settings."
      />
      {apartments.length === 0 ? (
        <p className="border border-sand bg-white p-8 text-center text-sm text-stone">
          Create an apartment first before blocking unavailable dates.
        </p>
      ) : (
        <AvailabilityManager apartments={apartments} blocks={blocks} />
      )}
    </div>
  );
}
