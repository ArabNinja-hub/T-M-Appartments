import { getRepository } from "@/lib/db";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { ImageGrid, ImageUploadForm } from "@/components/admin/image-manager";

export const metadata = { title: "Photographs" };

export default async function AdminMediaPage({
  searchParams,
}: {
  searchParams: Promise<{ apartment?: string }>;
}) {
  const { apartment } = await searchParams;
  const repo = await getRepository();
  const [images, apartments] = await Promise.all([
    repo.listGalleryImages(),
    repo.listApartments({ includeUnpublished: true }),
  ]);
  const validApartmentId = apartments.some((a) => a.id === apartment) ? apartment : "";

  return (
    <div>
      <AdminPageHeader
        title="Photographs"
        description="Upload real property photography, write accessible alt text, and choose cover images for each apartment."
      />

      <div className="grid items-start gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <ImageUploadForm apartments={apartments} initialApartmentId={validApartmentId} />
          </div>
        </div>
        <div className="lg:col-span-8">
          <ImageGrid images={images} apartments={apartments} />
        </div>
      </div>
    </div>
  );
}
