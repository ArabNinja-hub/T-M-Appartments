import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAdminIdentity } from "@/lib/auth/server";
import { getLocalAdminConfigStatus } from "@/lib/auth/session";
import { getBackendMode } from "@/lib/env";
import { AdminLoginForm } from "@/components/admin/login-form";
import { BrandMark } from "@/components/layout/brand-mark";

function safeNext(raw: string | undefined): string {
  if (raw && raw.startsWith("/admin") && !raw.startsWith("//") && !raw.includes("\\")) {
    if (raw.startsWith("/admin/login")) return "/admin";
    return raw;
  }
  return "/admin";
}

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const identity = await getAdminIdentity();
  if (identity) redirect(safeNext(next));

  const mode = getBackendMode();
  const localConfig = getLocalAdminConfigStatus();

  return (
    <div className="flex min-h-screen flex-col bg-forest px-5 py-8 text-ivory sm:justify-center">
      <div className="mx-auto w-full max-w-md">
        <div className="flex items-center justify-between">
          <BrandMark light href="/" />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ivory/70 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to website
          </Link>
        </div>

        <div className="mt-10 border border-sand bg-ivory p-7 text-charcoal shadow-lift sm:p-9">
          <p className="eyebrow text-brass-deep">Restricted access</p>
          <h1 className="mt-3 font-serif text-4xl font-medium leading-tight">Owner &amp; manager sign-in</h1>
          <p className="mt-2 text-sm text-stone">
            Manage apartments, photographs, availability and guest booking enquiries.
          </p>

          <AdminLoginForm
            nextPath={safeNext(next)}
            defaultEmail={mode === "local" && localConfig.ready ? localConfig.email : ""}
          />
        </div>

        <p className="mt-6 text-center text-[12px] text-ivory/55">
          {mode === "supabase"
            ? "Authenticated via Supabase Auth with admin role verification."
            : "Local development authentication. Configure Supabase Auth before multi-user hosting."}
        </p>
      </div>
    </div>
  );
}
