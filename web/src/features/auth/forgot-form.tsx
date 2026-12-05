"use client";

import { useDict } from "@/components/i18n/use-dict";
import { MailCheck } from "lucide-react";
import Link from "@/components/i18n/link";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/states";
import { ApiError, apiPost } from "@/lib/api/client";

export function ForgotForm() {
  const a = useDict().auth;
  const id = useId();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setFieldError(a.errForgotEmail);
      return;
    }
    setFieldError(null);
    setBusy(true);
    try {
      await apiPost("/auth/password/forgot", { email: email.trim() });
      setSent(true);
    } catch (err) {
      setError(err instanceof ApiError ? err : new ApiError("INTERNAL", a.errGeneric, 0));
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div role="status" className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-6">
        <MailCheck aria-hidden="true" className="size-7 text-risk-none" />
        <h2 className="text-xl font-medium text-ink-900">{a.checkEmail}</h2>
        <p className="text-ink-700">
          {a.sentBefore}
          <strong className="text-ink-900">{email.trim()}</strong>
          {a.sentAfter}
        </p>
        <p className="text-sm text-ink-500">
          {a.nothingArrived}
        </p>
        <Link href="/login" className="w-fit font-medium text-brand underline underline-offset-2">
          {a.backToSignIn}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5" aria-busy={busy}>
      {error && (
        <ErrorState
          title={error.code === "RATE_LIMITED" ? a.wait : a.sendFailed}
          body={error.message}
          requestId={error.requestId}
        />
      )}
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-email`} className="text-sm font-medium text-ink-900">
          {a.email}
        </label>
        <input
          id={`${id}-email`}
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={fieldError ? true : undefined}
          aria-describedby={fieldError ? `${id}-err` : undefined}
          className="h-12 w-full rounded-[var(--radius-control)] border border-line-strong bg-surface px-3 text-ink-900"
        />
        {fieldError && (
          <p id={`${id}-err`} className="text-sm text-risk-critical">
            {fieldError}
          </p>
        )}
      </div>
      <Button type="submit" size="lg" loading={busy} className="w-full">
        {a.sendLink}
      </Button>
      <p className="text-center text-sm text-ink-700">
        {a.remembered}{" "}
        <Link href="/login" className="font-medium text-brand underline underline-offset-2">
          {a.signIn}
        </Link>
      </p>
    </form>
  );
}
