import { ENQUIRY_STATUS_LABELS, type EnquiryStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<EnquiryStatus, string> = {
  new: "bg-[#fdf3e3] text-[#8a5a12] border-[#ecd3a3]",
  in_progress: "bg-[#eaf1f8] text-[#2c5378] border-[#c9dbec]",
  awaiting_guest: "bg-[#f1eef9] text-[#53418a] border-[#d9d0ef]",
  confirmed: "bg-[#e7f3ec] text-[#255b40] border-[#c2dfcf]",
  declined: "bg-[#faeae7] text-[#8e3626] border-[#ebc8c2]",
  archived: "bg-stone/10 text-stone border-stone/20",
};

export function EnquiryStatusBadge({ status, className }: { status: EnquiryStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        STATUS_STYLES[status],
        className,
      )}
    >
      {ENQUIRY_STATUS_LABELS[status]}
    </span>
  );
}
