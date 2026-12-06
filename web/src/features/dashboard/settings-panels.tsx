"use client";

import { Eraser, Smartphone } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { useLang } from "@/components/i18n/lang-context";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { workspaceFor } from "@/content/workspace";
import { SeniorToggle } from "@/features/a11y/senior-mode";
import { ThemeChoiceGroup } from "@/features/theme/theme-switch";
import { LANG_NAME, LIVE_LANGS, type Lang } from "@/i18n/config";
import { ApiError, apiGet, apiRequest } from "@/lib/api/client";
import { cn } from "@/lib/cn";

type Prefs = { notify_in_app: boolean; notify_email_security: boolean; language: Lang };

function Row({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-4 first:border-t-0 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex max-w-lg flex-col gap-0.5">
        <span className="font-medium text-ink-900">{title}</span>
        {hint && <span className="text-sm text-ink-700">{hint}</span>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

/** Accessible on/off switch (role="switch"). */
function Switch({ label, checked, onChange, disabled }: { label: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors disabled:opacity-50",
        checked ? "border-[var(--accent-teal)] bg-[var(--accent-teal)]" : "border-line-strong bg-paper-sunken",
      )}
    >
      <span className={cn("inline-block size-5 rounded-full bg-white shadow transition-transform", checked ? "translate-x-6" : "translate-x-1")} />
    </button>
  );
}

/** Preferences saved on the account (GET/PATCH /me/preferences). */
function usePrefs() {
  const t = workspaceFor(useLang()).set;
  const toast = useToast();
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  useEffect(() => {
    const ac = new AbortController();
    apiGet<Prefs>("/me/preferences", ac.signal)
      .then(setPrefs)
      .catch(() => undefined);
    return () => ac.abort();
  }, []);
  const save = async (patch: Partial<Prefs>) => {
    const before = prefs;
    if (prefs) setPrefs({ ...prefs, ...patch });
    try {
      const next = await apiRequest<Prefs>("PATCH", "/me/preferences", patch);
      setPrefs(next);
      window.dispatchEvent(new CustomEvent("cv:prefs", { detail: next }));
      toast({ kind: "success", title: t.saved });
    } catch (e) {
      setPrefs(before);
      toast({ kind: "danger", title: e instanceof ApiError ? e.message : t.failed });
    }
  };
  return { prefs, save };
}

export function AppearancePanel({ themeLabel }: { themeLabel: string }) {
  const t = workspaceFor(useLang()).set;
  return (
    <div className="flex flex-col gap-4">
      <Row title={themeLabel} hint={t.appearanceHint}>
        <ThemeChoiceGroup />
      </Row>
      <Row title={t.larger} hint={t.largerHint}>
        <SeniorToggle variant="full" />
      </Row>
    </div>
  );
}

export function LanguagePanel() {
  const t = workspaceFor(useLang()).set;
  const { prefs, save } = usePrefs();
  const id = useId();
  return (
    <div className="flex flex-col gap-4">
      <Row title={t.sections.language} hint={t.languageHint}>
        <LanguageSwitch variant="full" />
      </Row>
      <Row title={t.emailLanguage} hint={t.emailLanguageHint}>
        <label htmlFor={id} className="sr-only">{t.emailLanguage}</label>
        <select
          id={id}
          value={prefs?.language ?? ""}
          disabled={!prefs}
          onChange={(e) => void save({ language: e.target.value as Lang })}
          className="h-12 rounded-[var(--radius-control)] border border-line-strong bg-surface px-3 text-ink-900"
        >
          {!prefs && <option value="">…</option>}
          {LIVE_LANGS.map((l) => <option key={l} value={l}>{LANG_NAME[l]}</option>)}
        </select>
      </Row>
    </div>
  );
}

export function NotificationsPanel() {
  const t = workspaceFor(useLang()).set;
  const { prefs, save } = usePrefs();
  return (
    <div className="flex flex-col gap-4">
      <Row title={t.inApp} hint={t.inAppHint}>
        <Switch label={t.inApp} checked={prefs?.notify_in_app ?? true} disabled={!prefs} onChange={(v) => void save({ notify_in_app: v })} />
      </Row>
      <Row title={t.emailSecurity} hint={t.emailSecurityHint}>
        <Switch label={t.emailSecurity} checked={prefs?.notify_email_security ?? true} disabled={!prefs} onChange={(v) => void save({ notify_email_security: v })} />
      </Row>
    </div>
  );
}

/** Keys this site keeps in the browser (never credentials). */
const DEVICE_KEYS = ["cv.theme", "cv.senior", "cv.sidebar.collapsed", "cv.sidebar.open", "cv.checkup.result", "cv.notif.seen", "cv.learn.progress.v1", "cv.intro.seen"];

export function PrivacyPanel() {
  const t = workspaceFor(useLang()).set;
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const erase = async () => {
    setBusy(true);
    try {
      const r = await apiRequest<{ deleted: number }>("DELETE", "/scans");
      toast({ kind: "success", title: t.erased(r.deleted) });
      setOpen(false);
    } catch (e) {
      toast({ kind: "danger", title: e instanceof ApiError ? e.message : t.failed });
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex flex-col gap-4">
      <Row title={t.erase} hint={t.eraseHint}>
        <Dialog
          open={open}
          onOpenChange={setOpen}
          title={t.erase}
          description={t.eraseHint}
          trigger={
            <Button variant="danger-soft">
              <Eraser aria-hidden="true" className="size-4" /> {t.erase}
            </Button>
          }
        >
          <div className="flex flex-wrap gap-2">
            <Button variant="danger" loading={busy} onClick={() => void erase()}>{t.eraseConfirm}</Button>
            <Button variant="ghost" onClick={() => setOpen(false)}>{workspaceFor(useLang()).ws.cancel}</Button>
          </div>
        </Dialog>
      </Row>
      <Row title={t.onDevice} hint={t.onDeviceHint}>
        <Button
          variant="secondary"
          onClick={() => {
            try {
              DEVICE_KEYS.forEach((k) => localStorage.removeItem(k));
            } catch {
              /* storage blocked */
            }
            toast({ kind: "neutral", title: t.clearedDevice });
          }}
        >
          <Smartphone aria-hidden="true" className="size-4" /> {t.clearDevice}
        </Button>
      </Row>
    </div>
  );
}
