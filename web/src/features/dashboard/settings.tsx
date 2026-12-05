"use client";

import { useLocalePath } from "@/components/i18n/lang-context";
import { Download, LogOut, Monitor, Smartphone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useState, type FormEvent } from "react";
import { formatTime } from "@/components/report/risk-meta";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ErrorState, Skeleton } from "@/components/ui/states";
import { ApiError, apiGet, apiPost, apiRequest } from "@/lib/api/client";
import { markSignedOut, signOut, useAuth } from "@/features/auth/session";

type SessionRow = { id: string; ua_label: string | null; created_at: string; last_seen_at: string; current: boolean };

function Section({ title, children, id }: { title: string; children: React.ReactNode; id: string }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-6">
      <h2 id={id} className="text-xl font-medium text-ink-900">
        {title}
      </h2>
      {children}
    </section>
  );
}

function PasswordInput({ label, value, onChange, autoComplete }: { label: string; value: string; onChange: (v: string) => void; autoComplete: string }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink-900">
        {label}
      </label>
      <input
        id={id}
        type="password"
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full rounded-[var(--radius-control)] border border-line-strong bg-surface px-3 text-ink-900"
      />
    </div>
  );
}

export function Settings() {
  const auth = useAuth();
  const router = useRouter();
  const lp = useLocalePath();
  const [sessions, setSessions] = useState<SessionRow[] | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  const [delOpen, setDelOpen] = useState(false);
  const [delPw, setDelPw] = useState("");
  const [delBusy, setDelBusy] = useState(false);
  const [delError, setDelError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setSessions(await apiGet<SessionRow[]>("/auth/sessions"));
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError("INTERNAL", "Couldn't load your devices.", 0));
    }
  }, []);

  useEffect(() => {
    // Initial data load from the API (external system), not derived state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const revoke = async (id?: string) => {
    try {
      await apiRequest<void>("DELETE", id ? `/auth/sessions/${id}` : "/auth/sessions");
      setNotice(id ? "That device has been signed out." : "All other devices have been signed out.");
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError("INTERNAL", "Couldn't sign that device out.", 0));
    }
  };

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwError(null);
    if (!current || next.length < 10) {
      setPwError(!current ? "Enter your current password." : "Your new password needs at least 10 characters.");
      return;
    }
    setPwBusy(true);
    try {
      await apiPost<void>("/auth/password/change", { current_password: current, new_password: next });
      setCurrent("");
      setNext("");
      setNotice("Password changed. Other devices have been signed out.");
      await load();
    } catch (err) {
      setPwError(err instanceof ApiError ? err.message : "Couldn't change your password.");
    } finally {
      setPwBusy(false);
    }
  };

  const deleteAccount = async () => {
    setDelError(null);
    setDelBusy(true);
    try {
      await apiRequest<void>("DELETE", "/me", { password: delPw });
      markSignedOut();
      router.replace(lp("/?nointro"));
    } catch (err) {
      setDelError(err instanceof ApiError ? err.message : "Couldn't delete your account.");
      setDelBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 tabIndex={-1} className="text-3xl font-medium text-ink-900 outline-none">
          Account &amp; security
        </h1>
        <p className="text-ink-700">{auth.user?.email}</p>
      </div>
      <div aria-live="polite">
        {notice && <p className="rounded-[var(--radius-card)] border border-risk-none bg-surface p-4 text-ink-900">{notice}</p>}
      </div>
      {error && <ErrorState body={error.message} requestId={error.requestId} />}

      <Section title="Devices signed in" id="devices-h">
        {!sessions ? (
          <Skeleton className="h-24 w-full" />
        ) : (
          <>
            <ul className="divide-y divide-line">
              {sessions.map((s) => {
                const Icon = /android|iphone/i.test(s.ua_label ?? "") ? Smartphone : Monitor;
                return (
                  <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <span className="flex items-center gap-3">
                      <Icon aria-hidden="true" className="size-5 text-ink-500" />
                      <span className="flex flex-col">
                        <span className="font-medium text-ink-900">
                          {s.ua_label ?? "Unknown device"}
                          {s.current && <span className="ml-2 text-sm font-normal text-risk-none">This device</span>}
                        </span>
                        <span className="text-sm text-ink-500">Last active {formatTime(s.last_seen_at)}</span>
                      </span>
                    </span>
                    {!s.current && (
                      <Button variant="ghost" onClick={() => revoke(s.id)}>
                        Sign out
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
            {sessions.length > 1 && (
              <Button variant="secondary" className="w-fit" onClick={() => revoke()}>
                Sign out all other devices
              </Button>
            )}
            <p className="text-sm text-ink-500">Don&apos;t recognise a device? Sign it out and change your password.</p>
          </>
        )}
      </Section>

      <Section title="Change password" id="pw-h">
        <form onSubmit={changePassword} className="flex max-w-md flex-col gap-4" noValidate>
          <PasswordInput label="Current password" value={current} onChange={setCurrent} autoComplete="current-password" />
          <PasswordInput label="New password (at least 10 characters)" value={next} onChange={setNext} autoComplete="new-password" />
          {pwError && (
            <p role="alert" className="text-sm text-risk-critical">
              {pwError}
            </p>
          )}
          <Button type="submit" loading={pwBusy} className="w-fit">
            Change password
          </Button>
        </form>
      </Section>

      <Section title="Your data" id="data-h">
        <p className="text-ink-700">Download everything ChakraView keeps about you: account details, devices, check history, saved reports and learning progress.</p>
        <a
          href="/api/v1/me/export"
          download
          className="inline-flex h-10 w-fit items-center gap-2 rounded-[var(--radius-control)] border border-ink-700 px-4 font-medium text-ink-900 hover:bg-paper-sunken"
        >
          <Download aria-hidden="true" className="size-4" /> Download my data
        </a>
      </Section>

      <Section title="Sign out or delete account" id="danger-h">
        <div className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            onClick={async () => {
              await signOut();
              router.replace(lp("/?nointro"));
            }}
          >
            <LogOut aria-hidden="true" className="size-4" /> Sign out
          </Button>
          <Dialog
            open={delOpen}
            onOpenChange={(o) => {
              setDelOpen(o);
              setDelError(null);
              setDelPw("");
            }}
            title="Delete your account?"
            description="This permanently deletes your account, check history, saved reports and learning progress. It can't be undone."
            trigger={<Button variant="danger">Delete my account</Button>}
          >
            <PasswordInput label="Enter your password to confirm" value={delPw} onChange={setDelPw} autoComplete="current-password" />
            {delError && (
              <p role="alert" className="text-sm text-risk-critical">
                {delError}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button variant="danger" loading={delBusy} disabled={!delPw} onClick={deleteAccount}>
                Delete permanently
              </Button>
              <Button variant="ghost" onClick={() => setDelOpen(false)}>
                Cancel
              </Button>
            </div>
          </Dialog>
        </div>
      </Section>
    </div>
  );
}
