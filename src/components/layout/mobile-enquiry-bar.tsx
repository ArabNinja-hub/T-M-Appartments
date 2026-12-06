"use client";

import { usePathname } from "next/navigation";
import { ButtonLink } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";

/** Sticky conversion bar on small screens; hidden on admin routes & confirmation page. */
export function MobileEnquiryBar({ whatsapp }: { whatsapp: string }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || pathname.startsWith("/enquire")) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-brass/30 bg-ivory/97 px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-10px_28px_-18px_rgba(28,36,32,0.35)] backdrop-blur-md md:hidden"
      aria-label="Quick booking actions"
    >
      <div className="grid grid-cols-[1fr_1.35fr] gap-2.5">
        <WhatsAppButton
          number={whatsapp}
          context={{ type: "general" }}
          label="WhatsApp"
          variant="secondary"
          size="sm"
          className="w-full"
        />
        <ButtonLink href="/enquire" size="sm" className="w-full">
          Check Dates
        </ButtonLink>
      </div>
    </div>
  );
}
