"use client";

import type { ReactNode } from "react";
import { Trash2 } from "lucide-react";
import { SubmitButton } from "./action-feedback";

export function ConfirmDeleteForm({
  action,
  hiddenFields,
  confirmMessage,
  label = "Delete",
  className,
}: {
  action: (formData: FormData) => void | Promise<void>;
  hiddenFields: Record<string, string>;
  confirmMessage: string;
  label?: ReactNode;
  className?: string;
}) {
  return (
    <form
      action={action}
      className={className}
      onSubmit={(event) => {
        if (!window.confirm(confirmMessage)) event.preventDefault();
      }}
    >
      {Object.entries(hiddenFields).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <SubmitButton variant="danger" pendingLabel="Deleting…">
        <Trash2 className="h-3.5 w-3.5" /> {label}
      </SubmitButton>
    </form>
  );
}
