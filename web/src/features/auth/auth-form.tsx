"use client";

import { useLocalePath } from "@/components/i18n/lang-context";
import { Eye, EyeOff } from "lucide-react";
import Link from "@/components/i18n/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useState, type FormEvent } from "react";
import type { ZxcvbnResult } from "@zxcvbn-ts/core";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/states";
import { loadChecker } from "@/features/password/strength";
import { ApiError } from "@/lib/api/client";
import { register, safeNext, signIn, useAuth } from "./session";

const STRENGTH = ["Very weak", "Weak", "Fair", "Strong", "Very strong"] as const;

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const id = useId();
  const router = useRouter();
  const params = useSearchParams();
  const lp = useLocalePath();
  const next = lp(safeNext(params.get("next")));
  const auth = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fieldError, setFieldError] = useState<{ email?: string; password?: string }>({});
  const [error, setError] = useState<ApiError | null>(null);
  const [strength, setStrength] = useState<ZxcvbnResult | null>(null);

  useEffect(() => {
    if (auth.status === "signed_in") router.replace(next);
  }, [auth.status, next, router]);

  useEffect(() => {
    if (mode !== "register" || !password) return;
    let cancelled = false;
    const t = window.setTimeout(async () => {
      const checker = await loadChecker();
      if (!cancelled) setStrength(checker.check(password.slice(0, 128), [email]));
    }, 150);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [mode, password, email]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: typeof fieldError = {};
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) errs.email = "Enter your email address, like name@example.com.";
    if (!password) errs.password = "Enter your password.";
    else if (mode === "register" && password.length < 10) errs.password = "Use at least 10 characters.";
    setFieldError(errs);
    setError(null);
    if (errs.email || errs.password) return;
    setBusy(true);
    try {
      if (mode === "login") await signIn(email.trim(), password);
      else await register(email.trim(), password);
      router.replace(next);
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : new ApiError("INTERNAL", "Something went wrong. Please try again.", 0);
      const field = apiErr.fields?.[0]?.field;
      if (apiErr.code === "VALIDATION_ERROR" && field === "password") setFieldError({ password: apiErr.message });
      else if (apiErr.code === "VALIDATION_ERROR" && field === "email") setFieldError({ email: "That email address doesn't look right." });
      else setError(apiErr);
    } finally {
      setBusy(false);
    }
  };

  const shownStrength = password ? strength : null;
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5" aria-busy={busy}>
      {error && (
        <ErrorState
          title={error.code === "CONFLICT" ? "You already have an account" : error.code === "RATE_LIMITED" ? "Please wait a moment" : mode === "login" ? "Couldn't sign you in" : "Couldn't create your account"}
          body={error.message}
          requestId={error.code === "UNAUTHENTICATED" || error.code === "CONFLICT" ? undefined : error.requestId}
          action={
            error.code === "CONFLICT" ? (
              <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-medium text-brand underline underline-offset-2">
                Sign in instead
              </Link>
            ) : undefined
          }
        />
      )}
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-email`} className="text-sm font-medium text-ink-900">
          Email address
        </label>
        <input
          id={`${id}-email`}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={fieldError.email ? true : undefined}
          aria-describedby={fieldError.email ? `${id}-email-err` : undefined}
          className="h-12 w-full rounded-[var(--radius-control)] border border-line-strong bg-surface px-3 text-ink-900"
        />
        {fieldError.email && (
          <p id={`${id}-email-err`} className="text-sm text-risk-critical">
            {fieldError.email}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-pw`} className="text-sm font-medium text-ink-900">
          {mode === "register" ? "Create a password" : "Password"}
        </label>
        <div className="flex gap-2">
          <input
            id={`${id}-pw`}
            type={show ? "text" : "password"}
            name="password"
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={fieldError.password ? true : undefined}
            aria-describedby={`${id}-pw-help`}
            className="h-12 w-full rounded-[var(--radius-control)] border border-line-strong bg-surface px-3 text-ink-900"
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
            aria-pressed={show}
            className="inline-flex size-12 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-line-strong text-ink-700 hover:bg-paper-sunken"
          >
            {show ? <EyeOff aria-hidden="true" className="size-5" /> : <Eye aria-hidden="true" className="size-5" />}
          </button>
        </div>
        {mode === "login" && (
          <Link href="/forgot-password" className="w-fit text-sm font-medium text-brand underline underline-offset-2">
            Forgot password?
          </Link>
        )}
        <div id={`${id}-pw-help`} className="text-sm" aria-live="polite">
          {fieldError.password ? (
            <p className="text-risk-critical">{fieldError.password}</p>
          ) : mode === "register" ? (
            <p className="text-ink-500">
              At least 10 characters. A few random words work well.
              {shownStrength && (
                <span className="ml-1 font-medium text-ink-900">Strength: {STRENGTH[shownStrength.score]}.</span>
              )}
            </p>
          ) : null}
        </div>
      </div>
      <Button type="submit" size="lg" loading={busy} className="w-full">
        {mode === "login" ? "Sign in" : "Create my account"}
      </Button>
      <p className="text-center text-sm text-ink-700">
        {mode === "login" ? (
          <>
            New to ChakraView?{" "}
            <Link href={`/register?next=${encodeURIComponent(next)}`} className="font-medium text-brand underline underline-offset-2">
              Create a free account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-medium text-brand underline underline-offset-2">
              Sign in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
