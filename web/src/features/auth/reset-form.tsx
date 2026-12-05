"use client";

import { CircleCheck } from "lucide-react";
import Link from "@/components/i18n/link";
import { useEffect, useId, useState, useSyncExternalStore, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/states";
import { ApiError, apiPost } from "@/lib/api/client";
import { markSignedOut } from "./session";

/** Reset code from "#token=…" (never sent to servers), or a legacy "?token=…" link. */
function readToken(): string {
  const fromHash = new URLSearchParams(window.location.hash.slice(1)).get("token");
  return fromHash ?? new URLSearchParams(window.location.search).get("token") ?? "";
}
const noSubscribe = () => () => {};

export function ResetForm() {
  const id = useId();
  // null while prerendering (no URL on the server); the real value on the client.
  const urlToken = useSyncExternalStore(noSubscribe, readToken, () => null);
  // Keep it after we wipe it from the address bar.
  const [kept, setKept] = useState<string | null>(null);
  const token = kept ?? urlToken;
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  useEffect(() => {
    if (urlToken && kept === null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- keep the secret, then remove it from the URL
      setKept(urlToken);
      window.history.replaceState(null, "", "/reset-password");
    }
  }, [urlToken, kept]);

  if (token === null) return null; // first paint on the server: nothing to show yet

  if (!token) {
    return (
      <ErrorState
        title="This reset link is incomplete"
        body="Open the link from your email again, or request a new one."
        action={<Link href="/forgot-password" className="font-medium text-brand underline underline-offset-2">Request a new link</Link>}
      />
    );
  }

  if (done) {
    return (
      <div role="status" className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-6">
        <CircleCheck aria-hidden="true" className="size-7 text-risk-none" />
        <h2 className="text-xl font-medium text-ink-900">Password changed</h2>
        <p className="text-ink-700">For your safety, we&apos;ve signed you out on every device. Sign in with your new password.</p>
        <Link
          href="/login?next=/dashboard"
          className="inline-flex h-12 w-fit items-center rounded-[var(--radius-control)] bg-brand px-6 font-medium text-[var(--surface)] hover:bg-brand-strong"
        >
          Sign in
        </Link>
      </div>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 10) return setFieldError("Use at least 10 characters.");
    if (password !== confirm) return setFieldError("The two passwords don't match.");
    setFieldError(null);
    setBusy(true);
    try {
      await apiPost("/auth/password/reset", { token, new_password: password });
      markSignedOut();
      setDone(true);
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : new ApiError("INTERNAL", "Something went wrong. Please try again.", 0);
      if (apiErr.fields?.[0]?.field === "new_password") setFieldError(apiErr.message);
      else setError(apiErr);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5" aria-busy={busy}>
      {error && (
        <ErrorState
          title="We couldn't reset your password"
          body={error.message}
          action={
            error.fields?.[0]?.field === "token" ? (
              <Link href="/forgot-password" className="font-medium text-brand underline underline-offset-2">
                Request a new link
              </Link>
            ) : undefined
          }
        />
      )}
      {(
        [
          ["New password", password, setPassword, `${id}-new`],
          ["Type it again", confirm, setConfirm, `${id}-confirm`],
        ] as const
      ).map(([label, value, set, inputId]) => (
        <div key={inputId} className="flex flex-col gap-1.5">
          <label htmlFor={inputId} className="text-sm font-medium text-ink-900">
            {label}
          </label>
          <input
            id={inputId}
            type="password"
            autoComplete="new-password"
            value={value}
            onChange={(e) => set(e.target.value)}
            aria-invalid={fieldError ? true : undefined}
            aria-describedby={`${id}-help`}
            className="h-12 w-full rounded-[var(--radius-control)] border border-line-strong bg-surface px-3 text-ink-900"
          />
        </div>
      ))}
      <p id={`${id}-help`} className={fieldError ? "text-sm text-risk-critical" : "text-sm text-ink-500"} aria-live="polite">
        {fieldError ?? "At least 10 characters. A few random words work well."}
      </p>
      <Button type="submit" size="lg" loading={busy} className="w-full">
        Save new password
      </Button>
    </form>
  );
}
