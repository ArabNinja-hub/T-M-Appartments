import { cn } from "@/lib/utils";

export function PriceDisplay({
  nightlyRate,
  currency,
  light = false,
  size = "md",
  className,
}: {
  nightlyRate: number | null;
  currency?: string;
  light?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  if (nightlyRate === null || nightlyRate === undefined) {
    return (
      <div className={className}>
        <span
          className={cn(
            "font-serif font-semibold leading-none",
            size === "lg" ? "text-3xl" : size === "sm" ? "text-xl" : "text-2xl",
            light ? "text-ivory" : "text-charcoal",
          )}
        >
          Price on enquiry
        </span>
        <span className={cn("mt-1 block text-[12px]", light ? "text-ivory/65" : "text-stone")}>
          Tailored quote for your dates &amp; stay length
        </span>
      </div>
    );
  }

  let formatted = `${currency ?? "ZMW"} ${nightlyRate.toLocaleString("en-US")}`;
  try {
    formatted = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "ZMW",
      maximumFractionDigits: nightlyRate % 1 === 0 ? 0 : 2,
    }).format(nightlyRate);
  } catch {
    // Fallback above if unsupported currency code.
  }

  return (
    <div className={className}>
      <span
        className={cn(
          "font-serif font-semibold leading-none",
          size === "lg" ? "text-4xl" : size === "sm" ? "text-xl" : "text-2xl",
          light ? "text-ivory" : "text-charcoal",
        )}
      >
        {formatted}
        <span className={cn("ml-1 font-sans text-[12px] font-medium", light ? "text-ivory/70" : "text-stone")}>
          / night
        </span>
      </span>
      <span className={cn("mt-1 block text-[12px]", light ? "text-ivory/65" : "text-stone")}>
        Final rate &amp; availability confirmed on enquiry
      </span>
    </div>
  );
}
