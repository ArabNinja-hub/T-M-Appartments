import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Container } from "./container";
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
  return (
    <section
      className={`relative overflow-hidden ${
        image ? "bg-forest text-ivory" : "border-b border-sand bg-linen text-charcoal"
      }`}
    >
      {image && (
        <>
          <Image
            src={image}
            alt={imageAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal/85 via-charcoal/60 to-charcoal/25" aria-hidden="true" />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/55 to-transparent" aria-hidden="true" />
        </>
      )}
      <Container className={`relative ${compact ? "py-16 sm:py-20" : "py-24 sm:py-32 lg:py-36"}`}>
        <Reveal>
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em]">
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
                      className={`hover:underline underline-offset-4 ${image ? "text-ivory/75 hover:text-white" : "text-stone hover:text-charcoal"}`}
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
          <p className={`eyebrow ${image ? "text-brass-light" : "text-brass-deep"}`}>{eyebrow}</p>
          <h1 className="mt-4 max-w-3xl font-serif text-[2.75rem] leading-[1.06] font-medium tracking-[-0.02em] sm:text-[3.5rem] lg:text-[4rem]">
            {title}
          </h1>
          {description && (
            <p className={`mt-5 max-w-2xl text-base leading-relaxed ${image ? "text-ivory/85" : "text-stone"}`}>
              {description}
            </p>
          )}
        </Reveal>
      </Container>
    </section>
  );
}
