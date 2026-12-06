"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { buildWhatsAppMessage, buildWhatsAppUrl, type WhatsAppContext } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { ButtonLink, buttonClasses, type ButtonSize, type ButtonVariant } from "./button";
import { Modal } from "./modal";
import { WhatsAppIcon } from "./whatsapp-icon";

export function WhatsAppButton({
  number,
  context,
  label = "WhatsApp Us",
  variant = "whatsapp",
  size = "md",
  className,
  showIcon = true,
  fallbackHref = "/enquire?preferredContact=whatsapp",
}: {
  number: string;
  context: WhatsAppContext;
  label?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  showIcon?: boolean;
  fallbackHref?: string;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const url = buildWhatsAppUrl(number, context);
  const message = buildWhatsAppMessage(context);

  if (url) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        data-whatsapp-context={context.type}
        className={buttonClasses({ variant, size, className })}
      >
        {showIcon && <WhatsAppIcon className="h-4 w-4 shrink-0" />}
        <span>{label}</span>
      </a>
    );
  }

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        data-whatsapp-context={context.type}
        data-whatsapp-unconfigured="true"
        className={cn(buttonClasses({ variant, size }), className)}
      >
        {showIcon && <WhatsAppIcon className="h-4 w-4 shrink-0" />}
        <span>{label}</span>
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Message T & M Apartments on WhatsApp"
        description="Direct WhatsApp dialling is being connected. Send your request via the enquiry form and choose WhatsApp as your preferred reply method."
      >
        <div className="p-6 sm:p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-whatsapp/10 text-whatsapp">
            <WhatsAppIcon className="h-5 w-5" />
          </div>
          <h3 className="mt-4 font-serif text-3xl font-medium leading-tight text-charcoal">
            Prefer to chat on WhatsApp?
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-stone">
            Our direct WhatsApp click-to-chat number is being connected. Send your request using our
            enquiry form and choose <strong className="text-charcoal">WhatsApp</strong> as your
            preferred reply method — we will respond there once availability has been checked.
          </p>
          <div className="mt-5 border border-sand bg-white p-4">
            <p className="eyebrow text-[10px] text-brass-deep">Your prepared message</p>
            <p className="mt-2 whitespace-pre-line text-[13px] leading-relaxed text-charcoal/85">{message}</p>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={fallbackHref} className="flex-1" onClick={() => setOpen(false)}>
              Request on WhatsApp
            </ButtonLink>
            <button
              type="button"
              onClick={copyMessage}
              className={buttonClasses({ variant: "secondary" })}
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied" : "Copy message"}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
