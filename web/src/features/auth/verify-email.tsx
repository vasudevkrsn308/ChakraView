"use client";

import { CircleCheck, MailCheck } from "lucide-react";
import Link from "@/components/i18n/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useDict } from "@/components/i18n/use-dict";
import { Button } from "@/components/ui/button";
import { ErrorState, Skeleton } from "@/components/ui/states";
import { ApiError, apiPost } from "@/lib/api/client";
import { refreshSession, useAuth } from "./session";

/** Token from "#token=…" (the fragment never reaches a server, so never a server log). */
function readToken(): string {
  return new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "";
}
const noSubscribe = () => () => {};

/** /verify-email: confirms the address as soon as the page opens. Works signed in or not. */
export function VerifyEmail() {
  const t = useDict().auth.verify;
  const fromUrl = useSyncExternalStore(noSubscribe, readToken, () => null);
  // Keep the token after it is wiped from the address bar (as reset-form.tsx does).
  const [kept, setKept] = useState<string | null>(null);
  const urlToken = kept ?? fromUrl;
  const started = useRef(false);
  const [state, setState] = useState<"working" | "done" | ApiError>("working");

  useEffect(() => {
    if (!urlToken || started.current) return;
    started.current = true;
    setKept(urlToken);
    window.history.replaceState(null, "", window.location.pathname); // drop the secret from the bar
    apiPost("/auth/verify/confirm", { token: urlToken })
      .then(() => refreshSession())
      .then(() => setState("done"))
      .catch((e: unknown) => setState(e instanceof ApiError ? e : new ApiError("INTERNAL", t.failedBody, 0)));
  }, [urlToken, t.failedBody]);

  if (urlToken === null) return null;
  if (!urlToken) return <ErrorState title={t.failed} body={t.incomplete} />;
  if (state === "working")
    return (
      <div role="status" className="flex flex-col gap-3">
        <span className="text-ink-700">{t.checking}</span>
        <Skeleton className="h-16 w-full" />
      </div>
    );
  if (state === "done")
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-6">
        <CircleCheck aria-hidden="true" className="size-8 text-teal" />
        <h2 className="text-2xl text-ink-900">{t.done}</h2>
        <p className="text-ink-700">{t.doneBody}</p>
        <Link href="/dashboard" className="font-medium text-brand underline underline-offset-2">
          {t.toOverview}
        </Link>
      </div>
    );
  return <ErrorState title={t.failed} body={`${state.message} ${t.failedBody}`} />;
}

/** Reminder shown in the signed-in workspace until the email is confirmed. */
export function VerifyBanner() {
  const t = useDict().auth.verify;
  const auth = useAuth();
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (auth.status !== "signed_in" || auth.user?.email_verified !== false) return null;
  const send = () => {
    setBusy(true);
    setError(null);
    apiPost("/auth/verify/send", {})
      .then(() => setSent(true))
      .catch((e: unknown) => setError(e instanceof ApiError ? e.message : t.failedBody))
      .finally(() => setBusy(false));
  };
  return (
    <div
      role="region"
      aria-label={t.title}
      className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-brand-tint p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="flex items-start gap-3 text-ink-900">
        <MailCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand" />
        {sent ? t.sent : t.banner}
      </p>
      {!sent && (
        <Button variant="secondary" onClick={send} disabled={busy}>
          {t.resend}
        </Button>
      )}
      {error && <p role="alert" className="text-sm text-risk-critical">{error}</p>}
    </div>
  );
}
