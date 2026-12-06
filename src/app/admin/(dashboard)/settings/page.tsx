import { getRepository } from "@/lib/db";
import { getMissingLaunchItems, getSiteSettings } from "@/lib/site-content";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { SettingsForm } from "@/components/admin/settings-form";

export const metadata = { title: "Website Settings" };

export default async function AdminSettingsPage() {
  const [settings, repo] = await Promise.all([getSiteSettings(), getRepository()]);
  const apartments = await repo.listApartments({ includeUnpublished: true });
  const hasConfirmedApartment = apartments.some((a) => a.isPublished && !a.isPlaceholder);
  const missingItems = getMissingLaunchItems(settings, hasConfirmedApartment);

  return (
    <div className="max-w-5xl">
      <AdminPageHeader
        title="Website Settings"
        description="Update confirmed contact details, Google Maps location, arrival times and homepage copy."
      />
      <SettingsForm settings={settings} missingItems={missingItems} />
    </div>
  );
}
