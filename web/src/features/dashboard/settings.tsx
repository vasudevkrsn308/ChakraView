"use client";

import { useLang, useLocalePath } from "@/components/i18n/lang-context";
import { Download, LogOut, Monitor, Smartphone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useState, type FormEvent } from "react";
import { useDict } from "@/components/i18n/use-dict";
import { useFormatTime } from "@/components/i18n/use-format-time";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { Dialog } from "@/components/ui/dialog";
import { ErrorState, Skeleton } from "@/components/ui/states";
import { ApiError, apiGet, apiPost, apiRequest } from "@/lib/api/client";
import { ProfileName } from "./profile-name";
import { accountExtrasFor } from "@/content/account-extras";
import { AppearancePanel, LanguagePanel, NotificationsPanel, PrivacyPanel } from "./settings-panels";
import { workspaceFor } from "@/content/workspace";
import { profileFor } from "@/content/profile";
import Link from "@/components/i18n/link";
import { markSignedOut, signOut, useAuth } from "@/features/auth/session";

type SessionRow = { id: string; ua_label: string | null; created_at: string; last_seen_at: string; current: boolean };

function Section({ title, children, id, anchor }: { title: string; children: React.ReactNode; id: string; anchor?: string }) {
  return (
    <section id={anchor} aria-labelledby={id} className="flex scroll-mt-24 flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-6">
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
  const dict = useDict();
  const lang = useLang();
  const t = dict.settings;
  const formatTime = useFormatTime();
  const toast = useToast();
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
      setError(e instanceof ApiError ? e : new ApiError("INTERNAL", t.loadFailed, 0));
    }
  }, [t.loadFailed]);

  useEffect(() => {
    // Initial data load from the API (external system), not derived state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const revoke = async (id?: string) => {
    try {
      await apiRequest<void>("DELETE", id ? `/auth/sessions/${id}` : "/auth/sessions");
      setNotice(id ? t.deviceOut : t.allOut);
      toast({ kind: "success", title: id ? t.deviceOut : t.allOut });
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError("INTERNAL", t.signOutFailed, 0));
    }
  };

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwError(null);
    if (!current || next.length < 10) {
      setPwError(!current ? t.errCurrent : t.errNew);
      return;
    }
    setPwBusy(true);
    try {
      await apiPost<void>("/auth/password/change", { current_password: current, new_password: next });
      setCurrent("");
      setNext("");
      setNotice(t.pwChanged);
      toast({ kind: "success", title: t.pwChanged });
      await load();
    } catch (err) {
      setPwError(err instanceof ApiError ? err.message : t.pwFailed);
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
      setDelError(err instanceof ApiError ? err.message : t.delFailed);
      setDelBusy(false);
    }
  };

  const w = workspaceFor(lang).set;
  const nav = [
    ["profile", w.sections.profile],
    ["appearance", w.sections.appearance],
    ["language", w.sections.language],
    ["notifications", w.sections.notifications],
    ["privacy", w.sections.privacy],
    ["security", w.sections.security],
  ] as const;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[13rem_minmax(0,1fr)]">
      <nav aria-label={w.title} className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <ul className="flex gap-1 overflow-x-auto lg:flex-col">
          {nav.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} className="block rounded-[var(--radius-control)] px-3 py-2 text-sm font-medium whitespace-nowrap text-ink-700 hover:bg-paper-sunken hover:text-ink-900">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    <div className="flex min-w-0 flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 tabIndex={-1} className="text-3xl font-medium text-ink-900 outline-none">
          {t.metaTitle}
        </h1>
        <p className="text-ink-700">{auth.user?.email}</p>
      </div>
      <div aria-live="polite">
        {notice && <p className="rounded-[var(--radius-card)] border border-risk-none bg-surface p-4 text-ink-900">{notice}</p>}
      </div>
      {error && <ErrorState body={error.message} requestId={error.requestId} />}

      <Section title={accountExtrasFor(lang).profile.title} id="profile-h" anchor="profile">
        <ProfileName />
        <Link href="/profile" className="w-fit text-sm font-medium text-brand underline underline-offset-2">{profileFor(lang).choose}</Link>
      </Section>

      <Section title={w.sections.appearance} id="theme-h" anchor="appearance">
        <AppearancePanel themeLabel={dict.theme.label} />
      </Section>

      <Section title={w.sections.language} id="language-h" anchor="language">
        <LanguagePanel />
      </Section>

      <Section title={w.sections.notifications} id="notifications-h" anchor="notifications">
        <NotificationsPanel />
      </Section>

      <Section title={w.sections.privacy} id="data-h" anchor="privacy">
        <p className="text-ink-700">{t.dataBody}</p>
        <a
          href="/api/v1/me/export"
          download
          className="inline-flex h-10 w-fit items-center gap-2 rounded-[var(--radius-control)] border border-ink-700 px-4 font-medium text-ink-900 hover:bg-paper-sunken"
        >
          <Download aria-hidden="true" className="size-4" /> {t.download}
        </a>
        <PrivacyPanel />
      </Section>

      <Section title={t.devices} id="devices-h" anchor="security">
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
                          {s.ua_label ?? t.unknownDevice}
                          {s.current && <span className="ml-2 text-sm font-normal text-risk-none">{t.thisDevice}</span>}
                        </span>
                        <span className="text-sm text-ink-500">{t.lastActive(formatTime(s.last_seen_at))}</span>
                      </span>
                    </span>
                    {!s.current && (
                      <Button variant="ghost" onClick={() => revoke(s.id)}>
                        {t.signOut}
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
            {sessions.length > 1 && (
              <Button variant="secondary" className="w-fit" onClick={() => revoke()}>
                {t.signOutOthers}
              </Button>
            )}
            <p className="text-sm text-ink-500">{t.unrecognised}</p>
          </>
        )}
      </Section>

      <Section title={t.changePw} id="pw-h">
        <form onSubmit={changePassword} className="flex max-w-md flex-col gap-4" noValidate>
          <PasswordInput label={t.currentPw} value={current} onChange={setCurrent} autoComplete="current-password" />
          <PasswordInput label={t.newPw} value={next} onChange={setNext} autoComplete="new-password" />
          {pwError && (
            <p role="alert" className="text-sm text-risk-critical">
              {pwError}
            </p>
          )}
          <Button type="submit" loading={pwBusy} className="w-fit">
            {t.changePw}
          </Button>
        </form>
      </Section>

      <Section title={t.danger} id="danger-h">
        <div className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            onClick={async () => {
              await signOut();
              router.replace(lp("/?nointro"));
            }}
          >
            <LogOut aria-hidden="true" className="size-4" /> {t.signOut}
          </Button>
          <Dialog
            open={delOpen}
            onOpenChange={(o) => {
              setDelOpen(o);
              setDelError(null);
              setDelPw("");
            }}
            title={t.delTitle}
            description={t.delBody}
            trigger={<Button variant="danger">{t.delButton}</Button>}
          >
            <PasswordInput label={t.delConfirmPw} value={delPw} onChange={setDelPw} autoComplete="current-password" />
            {delError && (
              <p role="alert" className="text-sm text-risk-critical">
                {delError}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button variant="danger" loading={delBusy} disabled={!delPw} onClick={deleteAccount}>
                {t.delPermanently}
              </Button>
              <Button variant="ghost" onClick={() => setDelOpen(false)}>
                {t.cancel}
              </Button>
            </div>
          </Dialog>
        </div>
      </Section>
    </div>
    </div>
  );
}
