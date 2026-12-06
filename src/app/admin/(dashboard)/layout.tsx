import { requireAdminPage } from "@/lib/auth/server";
import { getRepository } from "@/lib/db";
import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const identity = await requireAdminPage("/admin");
  let newEnquiriesCount = 0;
  try {
    const repo = await getRepository();
    const stats = await repo.getDashboardStats();
    newEnquiriesCount = stats.newEnquiries;
  } catch (error) {
    console.error("[admin-layout] Unable to load enquiry badge count:", error);
  }

  return (
    <AdminShell identity={identity} newEnquiriesCount={newEnquiriesCount}>
      {children}
    </AdminShell>
  );
}
