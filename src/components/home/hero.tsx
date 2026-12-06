import Image from "next/image";
import { CalendarCheck, ChefHat, MessageCircle, ShieldCheck, Wifi } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PlaceholderBadge } from "@/components/ui/placeholder-badge";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";

const HERO_HIGHLIGHTS = [
  { icon: ChefHat, label: "Equipped kitchens", detail: "Cook on your own schedule" },
  { icon: Wifi, label: "Work-ready Wi-Fi", detail: "Set up for remote days" },
  { icon: ShieldCheck, label: "Self-contained privacy", detail: "Your own front door" },
  { icon: MessageCircle, label: "Direct host assistance", detail: "Clear, personal replies" },
];

/** Splits an editable headline at the first comma so the closing phrase gets an editorial italic accent. */
function renderHeadline(title: string) {
  const commaIndex = title.indexOf(",");
  if (commaIndex === -1 || commaIndex === title.length - 1) return title;
  const lead = title.slice(0, commaIndex + 1);
  const accent = title.slice(commaIndex + 1).trimStart();
  return (
    <>
      {lead}{" "}
      <em className="text-brass-light">{accent}</em>
    </>
  );
}

export function Hero({ settings }: { settings: SiteSettings }) {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative flex min-h-[90svh] items-center overflow-hidden bg-forest text-ivory"
    >
      <Image
        src="/images/placeholders/hero-living.jpg"
        alt="Sunlit open-plan apartment living and dining space in warm neutral tones"
        fill
        priority
        fetchPriority="high"
        sizes="100vw"
        className="object-cover object-[62%_center]"
      />
      {/* Directional scrim: deep contrast behind copy, open daylight on the interior */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#0e1511]/85 via-[#0e1511]/75 to-[#0e1511]/90 sm:bg-gradient-to-r sm:from-[#0e1511]/93 sm:via-[#0e1511]/62 sm:to-[#0e1511]/12"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-[#0e1511]/85 via-[#0e1511]/35 to-transparent"
      />

      <Container className="relative z-10 pb-44 pt-[124px] sm:pb-48 sm:pt-[144px] lg:pb-36 lg:pt-[148px]">
        <div className="max-w-[740px]">
          <div className="flex items-center gap-4">
            <span className="h-9 w-px bg-brass-light/80" aria-hidden="true" />
            <p className="eyebrow text-brass-light">
              T &amp; M Apartments · Self-Contained Stays
            </p>
          </div>

          <h1
            id="hero-heading"
            className="mt-6 font-serif text-[3.05rem] leading-[0.99] font-medium tracking-[-0.025em] text-white sm:text-[4.35rem] lg:text-[5.1rem]"
          >
            {renderHeadline(settings.heroTitle)}
          </h1>

          <p className="mt-6 max-w-[34rem] text-[16px] leading-[1.75] text-ivory/85 sm:text-[17.5px]">
            {settings.heroSubtitle}
          </p>

          <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
            <ButtonLink href="/enquire" variant="light" size="lg" withArrow className="sm:min-w-[236px]">
              Enquire About Your Stay
            </ButtonLink>
            <WhatsAppButton
              number={settings.whatsapp}
              context={{ type: "general" }}
              label="Ask on WhatsApp"
              variant="outline-light"
              size="lg"
              className="sm:min-w-[200px]"
            />
          </div>

          <p className="mt-5 flex items-center gap-2 text-[12.5px] text-ivory/70">
            <CalendarCheck className="h-4 w-4 shrink-0 text-brass-light" aria-hidden="true" />
            No payment required to enquire · Availability personally verified before you commit
          </p>

          <ul className="mt-9 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/15 pt-6 sm:grid-cols-4 sm:gap-x-0 sm:divide-x sm:divide-white/15">
            {HERO_HIGHLIGHTS.map(({ icon: Icon, label, detail }, idx) => (
              <li
                key={label}
                className={idx > 0 ? "sm:pl-5" : undefined}
              >
                <div className="flex items-center gap-2 text-[13px] font-semibold text-white">
                  <Icon className="h-4 w-4 shrink-0 text-brass-light" aria-hidden="true" />
                  {label}
                </div>
                <p className="mt-1 pl-6 text-[11.5px] text-ivory/65">{detail}</p>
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
