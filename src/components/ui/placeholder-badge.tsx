import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function PlaceholderBadge({
  label = "Sample layout — details to be confirmed",
  dark = false,
  className,
}: {
  label?: string;
  dark?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] rounded-[2px] border",
        dark
          ? "bg-charcoal/70 text-ivory border-white/20 backdrop-blur-sm"
          : "bg-linen text-brass-deep border-sand-deep",
        className,
      )}
    >
      <Info className="h-3 w-3 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}
