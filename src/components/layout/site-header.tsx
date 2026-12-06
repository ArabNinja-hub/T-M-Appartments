"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Info, Menu, Phone, X } from "lucide-react";
import { PRIMARY_NAV } from "@/config/navigation";
import { buildTelUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { BrandMark } from "./brand-mark";

export function SiteHeader({
  whatsapp,
  phone,
  previewMode,
}: {
  whatsapp: string;
  phone: string;
  previewMode: boolean;
}) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const telUrl = buildTelUrl(phone);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 20);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (event.key === "Tab" && drawerRef.current) {
        const items = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
        ).filter((el) => el.offsetParent !== null);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  const overlayHero = isHome && !scrolled && !mobileOpen;
  const light = overlayHero;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      {previewMode && (
        <div className="relative z-50 border-b border-sand bg-linen text-charcoal">
          <div className="mx-auto flex max-w-[1280px] items-center justify-center gap-2 px-4 py-1.5 text-center text-[11px] leading-snug text-stone">
            <Info className="h-3.5 w-3.5 shrink-0 text-brass-deep" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-charcoal">Pre-launch preview:</strong> Photography,
              sample layouts &amp; unconfirmed details are clearly marked placeholders.
            </span>
          </div>
        </div>
      )}

      <header
        className={cn(
          "sticky top-0 z-50 h-[76px] border-b transition-all duration-300",
          isHome && "-mb-[76px]",
          light
            ? "border-white/10 bg-gradient-to-b from-black/45 to-transparent text-white"
            : "border-sand/80 bg-ivory/95 text-charcoal backdrop-blur-md",
        )}
      >
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
          <BrandMark light={light} />

          <nav aria-label="Primary navigation" className="hidden lg:block">
            <ul className="flex items-center gap-7 xl:gap-9">
              {PRIMARY_NAV.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative inline-flex py-2 text-[12px] font-semibold uppercase tracking-[0.16em] transition-colors",
                        light
                          ? active
                            ? "text-white"
                            : "text-white/80 hover:text-white"
                          : active
                            ? "text-charcoal"
                            : "text-stone hover:text-charcoal",
                      )}
                    >
                      {item.label}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute inset-x-0 bottom-0 h-px origin-left transition-transform duration-300",
                          light ? "bg-brass-light" : "bg-brass",
                          active ? "scale-x-100" : "scale-x-0",
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <WhatsAppButton
              number={whatsapp}
              context={{ type: "general" }}
              label="WhatsApp"
              variant={light ? "outline-light" : "secondary"}
              size="sm"
            />
            <ButtonLink href="/enquire" variant={light ? "light" : "primary"} size="sm">
              Enquire Now
            </ButtonLink>
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            className={cn(
              "inline-flex h-11 w-11 items-center justify-center border lg:hidden transition-colors",
              light ? "border-white/30 text-white hover:bg-white/10" : "border-sand-deep text-charcoal hover:bg-linen",
            )}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div
          id="mobile-navigation"
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a[href]")) setMobileOpen(false);
          }}
          className="fixed inset-0 z-[80] flex flex-col bg-ivory lg:hidden"
        >
          <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-sand px-5 sm:px-8">
            <BrandMark />
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => {
                setMobileOpen(false);
                menuButtonRef.current?.focus();
              }}
              aria-label="Close navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center border border-sand-deep text-charcoal hover:bg-linen"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav aria-label="Mobile navigation" className="flex-1 overflow-y-auto px-5 py-8 sm:px-8">
            <ul className="space-y-1">
              {PRIMARY_NAV.map((item, idx) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href} className="border-b border-sand/70">
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className="flex min-h-[60px] items-center justify-between py-3"
                    >
                      <span
                        className={cn(
                          "font-serif text-[2rem] leading-none",
                          active ? "text-brass-deep italic" : "text-charcoal",
                        )}
                      >
                        {item.label}
                      </span>
                      <span className="text-[11px] font-semibold tracking-[0.2em] text-stone/60">
                        0{idx + 1}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-8 space-y-3">
              <ButtonLink href="/enquire" size="lg" className="w-full">
                Check Dates &amp; Enquire
              </ButtonLink>
              <WhatsAppButton
                number={whatsapp}
                context={{ type: "general" }}
                label="Ask a question on WhatsApp"
                size="lg"
                className="w-full"
              />
              {telUrl && (
                <a
                  href={telUrl}
                  className="flex min-h-[44px] items-center justify-center gap-2 text-sm font-semibold text-charcoal underline-offset-4 hover:underline"
                >
                  <Phone className="h-4 w-4" /> {phone}
                </a>
              )}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
