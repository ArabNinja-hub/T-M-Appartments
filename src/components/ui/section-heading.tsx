import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { TextLink } from "./button";

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  light = false,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: { href: string; label: string };
  align?: "left" | "center";
  light?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
        align === "center" && "md:flex-col md:items-center text-center max-w-2xl mx-auto",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && (
          <p className={cn("eyebrow mb-4 flex items-center gap-3", align === "center" && "justify-center", light ? "text-brass-light" : "text-brass-deep")}>
            <span className={cn("inline-block h-px w-7", light ? "bg-brass-light/80" : "bg-brass/70")} aria-hidden="true" />
            {eyebrow}
            {align === "center" && (
              <span className={cn("inline-block h-px w-7", light ? "bg-brass-light/80" : "bg-brass/70")} aria-hidden="true" />
            )}
          </p>
        )}
        <h2
          className={cn(
            "font-serif text-[2.35rem] leading-[1.06] font-medium tracking-[-0.02em] sm:text-[3rem] lg:text-[3.2rem]",
            light ? "text-ivory" : "text-charcoal",
          )}
        >
          {title}
        </h2>
        {description && (
          <p className={cn("mt-5 text-[15.5px] leading-[1.75]", light ? "text-ivory/75" : "text-stone", align === "left" && "max-w-xl")}>
            {description}
          </p>
        )}
      </div>
      {action && (
        <div className="shrink-0 pb-1">
          <TextLink href={action.href} light={light}>
            {action.label}
          </TextLink>
        </div>
      )}
    </div>
  );
}
