import Image from "next/image";
import { ChefHat, MessageCircle, ShieldCheck, Wifi } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PlaceholderBadge } from "@/components/ui/placeholder-badge";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";

const HERO_HIGHLIGHTS = [
  { icon: ChefHat, label: "Equipped kitchens" },
  { icon: Wifi, label: "Work-ready Wi-Fi" },
  { icon: ShieldCheck, label: "Private, self-contained space" },
  { icon: MessageCircle, label: "Direct host assistance" },
];

export function Hero({ settings }: { settings: SiteSettings }) {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative flex min-h-[88svh] items-center overflow-hidden bg-forest text-ivory"
    >
      <Image
        src="/images/placeholders/hero-living.jpg"
        alt="Sunlit open-plan apartment living and dining space in warm neutral tones"
        fill
        priority
        fetchPriority="high"
        sizes="100vw"
        className="object-cover object-[65%_center]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#121915]/90 via-[#121915]/65 to-[#121915]/20"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#121915]/75 to-transparent"
      />

      <Container className="relative z-10 pb-36 pt-[136px] sm:pt-[156px] lg:pb-44 lg:pt-[172px]">
        <div className="max-w-[690px]">
          <p className="eyebrow flex items-center gap-3 text-brass-light">
            <span className="inline-block h-px w-8 bg-brass-light/70" aria-hidden="true" />
            T &amp; M Apartments · Self-Contained Stays
          </p>
          <h1
            id="hero-heading"
            className="mt-6 font-serif text-[2.85rem] leading-[1.04] font-medium tracking-[-0.02em] text-white sm:text-[3.9rem] lg:text-[4.5rem]"
          >
            {settings.heroTitle}
          </h1>
          <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-ivory/85 sm:text-[17px]">
            {settings.heroSubtitle}
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <ButtonLink href="/enquire" variant="light" size="lg" withArrow>
              Enquire About Your Stay
            </ButtonLink>
            <WhatsAppButton
              number={settings.whatsapp}
              context={{ type: "general" }}
              label="Ask on WhatsApp"
              variant="outline-light"
              size="lg"
            />
          </div>

          <ul className="mt-12 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/15 pt-6 sm:grid-cols-4">
            {HERO_HIGHLIGHTS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2.5 text-[12.5px] font-medium text-ivory/85">
                <Icon className="h-4 w-4 shrink-0 text-brass-light" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </Container>

      {settings.previewMode && (
        <div className="absolute right-5 top-[96px] z-10 hidden sm:block lg:right-12">
          <PlaceholderBadge dark label="Placeholder photography" />
        </div>
      )}
    </section>
  );
}
