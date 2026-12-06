"use client";

import { useFormStatus } from "react-dom";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import type { AdminActionState } from "@/lib/admin/action-types";
import { cn } from "@/lib/utils";

export function ActionFeedback({ state }: { state: AdminActionState }) {
  if (!state.message) return null;
  return (
    <div
      role={state.ok ? "status" : "alert"}
      className={cn(
        "flex items-start gap-2.5 border px-4 py-3 text-[13.5px] leading-snug",
        state.ok
          ? "border-sage/30 bg-sage/[0.07] text-sage"
          : "border-terracotta/30 bg-terracotta/[0.06] text-terracotta",
      )}
    >
      {state.ok ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
      ) : (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      )}
      <span>{state.message}</span>
    </div>
  );
}

export function SubmitButton({
  children,
  pendingLabel = "Saving…",
  variant = "primary",
  className,
}: {
  children: React.ReactNode;
  pendingLabel?: string;
  variant?: "primary" | "secondary" | "danger";
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[2px] px-5 py-2 text-[12px] font-bold uppercase tracking-[0.14em] transition-colors disabled:opacity-60 cursor-pointer",
        variant === "primary" && "bg-forest text-ivory hover:bg-forest-light",
        variant === "secondary" && "border border-sand-deep bg-white text-charcoal hover:bg-linen",
        variant === "danger" && "border border-terracotta/40 bg-white text-terracotta hover:bg-terracotta hover:text-white",
        className,
      )}
    >
      {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      {pending ? pendingLabel : children}
    </button>
  );
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-[12px] font-medium text-terracotta">{message}</p>;
}
