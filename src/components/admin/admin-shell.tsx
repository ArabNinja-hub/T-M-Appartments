"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Building2,
  CalendarOff,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from "lucide-react";
import { logoutAction } from "@/lib/auth/actions";
import type { AdminIdentity } from "@/lib/auth/server";
import { getBackendMode } from "@/lib/env";
import { cn } from "@/lib/utils";
import { BrandMark } from "@/components/layout/brand-mark";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, exact: false },
  { href: "/admin/apartments", label: "Apartments", icon: Building2, exact: false },
  { href: "/admin/media", label: "Photographs", icon: Images, exact: false },
  { href: "/admin/availability", label: "Availability & Blocks", icon: CalendarOff, exact: false },
  { href: "/admin/settings", label: "Website Settings", icon: Settings, exact: false },
];

export function AdminShell({
  identity,
  newEnquiriesCount,
  children,
}: {
  identity: AdminIdentity;
  newEnquiriesCount: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const mode = getBackendMode();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const nav = (
    <nav aria-label="Admin navigation" className="flex-1 space-y-1 px-3 py-6">
      {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-[42px] items-center justify-between gap-3 rounded-[3px] px-3.5 py-2.5 text-[13.5px] font-medium transition-colors",
              active
                ? "bg-white/12 text-white"
                : "text-ivory/70 hover:bg-white/6 hover:text-white",
            )}
          >
            <span className="flex items-center gap-3">
              <Icon className={cn("h-4 w-4", active ? "text-brass-light" : "text-ivory/60")} />
              {label}
            </span>
            {href === "/admin/enquiries" && newEnquiriesCount > 0 && (
              <span className="rounded-full bg-brass-light px-2 py-0.5 text-[10.5px] font-bold text-charcoal">
                {newEnquiriesCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#f7f6f3]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-forest lg:flex">
        <div className="border-b border-white/10 px-6 py-6">
          <BrandMark light href="/admin" />
          <p className="mt-3 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-ivory/50">
            Property Management
          </p>
        </div>
        {nav}
        <div className="border-t border-white/10 p-4">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between px-2 py-2 text-[12.5px] text-ivory/75 hover:text-white"
          >
            View public website <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <p className="mt-2 truncate px-2 text-[11.5px] text-ivory/50" title={identity.email}>
            Signed in as {identity.email}
          </p>
          <form action={logoutAction} className="mt-2">
            <button
              type="submit"
              className="flex w-full items-center gap-2 rounded-[3px] px-2 py-2 text-left text-[12.5px] font-semibold text-ivory/80 hover:bg-white/8 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-charcoal/60"
          />
          <aside
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("a[href]")) setOpen(false);
            }}
            className="relative flex h-full w-72 max-w-[85vw] flex-col bg-forest text-ivory"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
              <BrandMark light href="/admin" />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center text-ivory/80 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {nav}
            <div className="border-t border-white/10 p-4">
              <Link href="/" target="_blank" className="block px-2 py-2 text-sm text-ivory/80">
                View public website ↗
              </Link>
              <form action={logoutAction}>
                <button type="submit" className="mt-1 flex w-full items-center gap-2 px-2 py-2 text-left text-sm font-semibold">
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </form>
            </div>
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-sand bg-ivory/95 px-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open admin menu"
              aria-expanded={open}
              className="flex h-10 w-10 items-center justify-center border border-sand-deep text-charcoal lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="hidden text-[13px] font-semibold text-charcoal sm:inline">T &amp; M Apartments Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold",
                mode === "supabase"
                  ? "border-sage/30 bg-sage/10 text-sage"
                  : "border-brass/40 bg-brass/10 text-brass-deep",
              )}
              title={
                mode === "supabase"
                  ? "Connected to Supabase Postgres & Storage"
                  : "Running on local SQLite database (data/local.db). Add Supabase keys for hosted production."
              }
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", mode === "supabase" ? "bg-sage" : "bg-brass")} />
              {mode === "supabase" ? "Supabase connected" : "Local database mode"}
            </span>
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1 text-[12px] font-semibold text-stone hover:text-charcoal sm:inline-flex"
            >
              View site <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>
        <main id="admin-main" className="px-4 py-8 sm:px-8 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AdminPageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-serif text-[2.15rem] font-medium leading-tight text-charcoal">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[14px] text-stone">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
