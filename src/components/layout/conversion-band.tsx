"use client";

import { usePathname } from "next/navigation";
import { ButtonLink } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";

/**
 * Pre-footer conversion band. Suppressed on /enquire and its receipt page where
 * the visitor is already inside (or has just completed) the enquiry flow.
 */
export function ConversionBand({ whatsapp }: { whatsapp: string }) {
  const pathname = usePathname();
  if (pathname.startsWith("/enquire")) return null;

  return (
    <div className="relative border-b border-white/10 bg-[#18261f]">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brass-light/50 to-transparent"
      />
      <div className="mx-auto flex max-w-[1280px] flex-col gap-9 px-5 py-16 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12 lg:py-20">
        <div className="max-w-2xl">
          <p className="eyebrow flex items-center gap-3 text-brass-light">
            <span className="inline-block h-px w-7 bg-brass-light/80" aria-hidden="true" />
            Plan your stay
          </p>
          <p className="mt-4 font-serif text-[2.35rem] leading-[1.08] font-medium tracking-[-0.02em] sm:text-[3rem]">
            Tell us your dates. We&apos;ll check availability and{" "}
            <em className="text-brass-light">tailor a quote for you.</em>
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[12.5px] text-ivory/75">
            <li className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-brass-light" aria-hidden="true" />
              Personally reviewed
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-brass-light" aria-hidden="true" />
              No online payment
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-brass-light" aria-hidden="true" />
              No obligation to book
            </li>
          </ul>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
          <ButtonLink href="/enquire" variant="light" size="lg" withArrow>
            Start an Enquiry
          </ButtonLink>
          <WhatsAppButton
            number={whatsapp}
            context={{ type: "general" }}
            label="Chat on WhatsApp"
            variant="outline-light"
            size="lg"
          />
        </div>
      </div>
    </div>
  );
}
