import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Container } from "./container";
import { PlaceholderBadge } from "./placeholder-badge";
import { Reveal } from "./reveal";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function PageHero({
  eyebrow,
  title,
  description,
  image,
  imageAlt = "",
  breadcrumbs = [{ label: "Home", href: "/" }],
  compact = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  breadcrumbs?: BreadcrumbItem[];
  compact?: boolean;
}) {
  const isBundledPlaceholder = Boolean(image?.startsWith("/images/placeholders/"));

  return (
    <section
      className={`relative overflow-hidden ${
        image ? "bg-forest text-ivory" : "border-b border-sand bg-linen text-charcoal"
      }`}
    >
      {image ? (
        <>
          <Image
            src={image}
            alt={imageAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111813]/88 via-[#111813]/58 to-[#111813]/18" aria-hidden="true" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111813]/60 to-transparent" aria-hidden="true" />
        </>
      ) : (
        <>
          {/* Quiet architectural keyline on compact editorial headers */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-6 top-0 hidden w-px bg-sand-deep/50 lg:block lg:right-16"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-6 top-8 hidden h-16 w-16 border-r border-t border-brass/35 lg:block lg:right-16 lg:-translate-x-8"
          />
        </>
      )}

      <Container className={`relative ${compact ? "py-14 sm:py-[4.5rem]" : "py-24 sm:py-32 lg:py-36"}`}>
        <Reveal>
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.18em]">
              {breadcrumbs.map((crumb, idx) => (
                <li key={`${crumb.label}-${idx}`} className="flex items-center gap-2">
                  {idx > 0 && (
                    <ChevronRight
                      className={`h-3 w-3 ${image ? "text-ivory/50" : "text-stone/50"}`}
                      aria-hidden="true"
                    />
                  )}
                  {crumb.href ? (
                    <Link
                      href={crumb.href}
                      className={`underline-offset-4 hover:underline ${image ? "text-ivory/75 hover:text-white" : "text-stone hover:text-charcoal"}`}
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className={image ? "text-brass-light" : "text-brass-deep"}>
                      {crumb.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>

          <p className={`eyebrow flex items-center gap-3 ${image ? "text-brass-light" : "text-brass-deep"}`}>
            <span className={`inline-block h-px w-7 ${image ? "bg-brass-light/80" : "bg-brass/70"}`} aria-hidden="true" />
            {eyebrow}
          </p>

          <h1 className="mt-4 max-w-3xl font-serif text-[2.85rem] leading-[1.02] font-medium tracking-[-0.025em] sm:text-[3.65rem] lg:text-[4.15rem]">
            {title}
          </h1>

          {description && (
            <p className={`mt-5 max-w-2xl text-[15.5px] leading-[1.75] sm:text-[16.5px] ${image ? "text-ivory/85" : "text-stone"}`}>
              {description}
            </p>
          )}
        </Reveal>
      </Container>

      {isBundledPlaceholder && (
        <div className="absolute bottom-5 right-5 z-10 hidden sm:block lg:right-12">
          <PlaceholderBadge dark label="Placeholder photography" />
        </div>
      )}
    </section>
  );
}
