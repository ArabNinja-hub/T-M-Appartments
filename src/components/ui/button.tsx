import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { WhatsAppIcon } from "./whatsapp-icon";

export type ButtonVariant =
  | "primary"
  | "brass"
  | "secondary"
  | "light"
  | "outline-light"
  | "whatsapp"
  | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-forest text-ivory border border-forest hover:bg-forest-light hover:border-forest-light shadow-[0_8px_22px_-12px_rgba(30,46,38,0.65)] hover:shadow-[0_12px_26px_-12px_rgba(30,46,38,0.75)] hover:-translate-y-px",
  brass:
    "bg-brass-deep text-ivory border border-brass-deep hover:bg-[#866736] hover:border-[#866736] shadow-[0_8px_22px_-12px_rgba(118,89,44,0.7)] hover:-translate-y-px",
  secondary:
    "bg-white/60 text-charcoal border border-charcoal/25 hover:border-charcoal hover:bg-white hover:-translate-y-px",
  light:
    "bg-ivory text-charcoal border border-ivory hover:bg-white hover:shadow-[0_10px_26px_-12px_rgba(0,0,0,0.45)] hover:-translate-y-px",
  "outline-light":
    "bg-white/[0.04] text-white border border-white/40 hover:border-white hover:bg-white/12 backdrop-blur-[3px]",
  whatsapp:
    "bg-whatsapp text-white border border-whatsapp hover:bg-[#184c37] shadow-[0_8px_22px_-14px_rgba(31,94,69,0.7)] hover:-translate-y-px",
  ghost:
    "bg-transparent text-charcoal border border-transparent hover:bg-linen",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-[40px] px-4 py-2 text-[11.5px]",
  md: "min-h-[46px] px-6 py-2.5 text-[12px]",
  lg: "min-h-[52px] px-7 py-3 text-[12.5px]",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(
    "inline-flex items-center justify-center gap-2.5 font-semibold uppercase tracking-[0.16em] rounded-[2px] transition-all duration-200 disabled:opacity-55 disabled:pointer-events-none cursor-pointer select-none",
    variantClasses[variant],
    sizeClasses[size],
    className,
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "md",
  className,
  withArrow = false,
  external = false,
  prefetch,
  onClick,
}: {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  withArrow?: boolean;
  external?: boolean;
  prefetch?: boolean;
  onClick?: () => void;
}) {
  const content = (
    <>
      {variant === "whatsapp" && <WhatsAppIcon className="h-4 w-4 shrink-0" />}
      <span>{children}</span>
      {withArrow && (
        <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      )}
    </>
  );
  const classes = cn("group", buttonClasses({ variant, size, className }));

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} prefetch={prefetch} onClick={onClick}>
      {content}
    </Link>
  );
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return (
    <button type={type} className={buttonClasses({ variant, size, className })} {...props}>
      {children}
    </button>
  );
}

/** Subtle editorial text link with animated underline. */
export function TextLink({
  href,
  children,
  className,
  light = false,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; light?: boolean }) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] pb-1 border-b transition-colors",
        light
          ? "text-ivory border-ivory/40 hover:border-ivory"
          : "text-charcoal border-charcoal/30 hover:border-brass hover:text-brass-deep",
        className,
      )}
      {...rest}
    >
      <span>{children}</span>
      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </Link>
  );
}
