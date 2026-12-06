import Link from "next/link";
import { cn } from "@/lib/utils";

export function BrandMark({
  light = false,
  className,
  href = "/",
}: {
  light?: boolean;
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="T & M Apartments — Home"
      className={cn("group inline-flex items-center gap-3 shrink-0", className)}
    >
      <span
        aria-hidden="true"
        className={cn(
          "relative flex h-10 w-10 items-center justify-center border transition-colors",
          light
            ? "border-brass-light/60 text-ivory group-hover:border-brass-light"
            : "border-brass/60 text-forest group-hover:border-brass",
        )}
      >
        <span className="font-serif text-[17px] font-semibold tracking-[0.02em] leading-none">
          T<span className="text-brass-light text-[12px] align-middle mx-[1px]">&amp;</span>M
        </span>
        <span
          className={cn(
            "pointer-events-none absolute inset-[3px] border",
            light ? "border-white/15" : "border-forest/10",
          )}
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-serif text-[21px] font-semibold tracking-[0.06em]",
            light ? "text-ivory" : "text-charcoal",
          )}
        >
          T &amp; M
        </span>
        <span
          className={cn(
            "mt-1 text-[8.5px] font-bold uppercase tracking-[0.34em]",
            light ? "text-ivory/75" : "text-stone",
          )}
        >
          Apartments
        </span>
      </span>
    </Link>
  );
}
