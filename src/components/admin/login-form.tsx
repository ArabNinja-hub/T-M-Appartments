"use client";

import { useActionState } from "react";
import { AlertCircle, Info, LockKeyhole } from "lucide-react";
import { loginAction, type LoginFormState } from "@/lib/auth/actions";
import { SubmitButton } from "./action-feedback";

const INITIAL_STATE: LoginFormState = { error: null, configNotice: null };

export function AdminLoginForm({
  nextPath,
  defaultEmail,
}: {
  nextPath: string;
  defaultEmail: string;
}) {
  const [state, formAction] = useActionState(loginAction, INITIAL_STATE);

  return (
    <form action={formAction} className="mt-8 space-y-5" noValidate>
      <input type="hidden" name="next" value={nextPath} />

      {state.error && (
        <div role="alert" className="flex items-start gap-2.5 border border-terracotta/30 bg-terracotta/[0.06] p-3.5 text-[13px] text-terracotta">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">{state.error}</p>
            {state.configNotice && <p className="mt-1 text-[12px]">{state.configNotice}</p>}
          </div>
        </div>
      )}

      <div>
        <label htmlFor="admin-email" className="mb-1.5 block text-[12px] font-bold uppercase tracking-[0.12em] text-charcoal">
          Email address
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={defaultEmail}
          className="field-input"
          placeholder="owner@yourdomain.com"
        />
      </div>

      <div>
        <label htmlFor="admin-password" className="mb-1.5 block text-[12px] font-bold uppercase tracking-[0.12em] text-charcoal">
          Password
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="field-input"
          placeholder="••••••••••••"
        />
      </div>

      <SubmitButton pendingLabel="Verifying…" className="w-full">
        <LockKeyhole className="h-3.5 w-3.5" /> Sign in to Dashboard
      </SubmitButton>

      <p className="flex items-start gap-2 text-[12px] leading-relaxed text-stone">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Restricted area for authorised T &amp; M Apartments administrators. Sign-in attempts are
        rate-limited and logged.
      </p>
    </form>
  );
}
