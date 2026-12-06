"use client";

import { Eraser, Smartphone } from "lucide-react";
import { useState } from "react";
import { useLang } from "@/components/i18n/lang-context";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { workspaceFor } from "@/content/workspace";
import { SeniorToggle } from "@/features/a11y/senior-mode";
import { ThemeChoiceGroup } from "@/features/theme/theme-switch";
import { clearHistory, eraseAll, getPrefs, setPrefs, useDeviceStore } from "@/lib/device-store";
import { cn } from "@/lib/cn";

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
  return (
    <div className="flex flex-col gap-4">
      <Row title={t.sections.language} hint={t.languageHint}>
        <LanguageSwitch variant="full" />
      </Row>
    </div>
  );
}

export function NotificationsPanel() {
  const t = workspaceFor(useLang()).set;
  const toast = useToast();
  const on = useDeviceStore(() => getPrefs().notify_in_app, true);
  return (
    <div className="flex flex-col gap-4">
      <Row title={t.inApp} hint={t.inAppHint}>
        <Switch
          label={t.inApp}
          checked={on}
          onChange={(v) => {
            setPrefs({ notify_in_app: v });
            toast({ kind: "success", title: t.saved });
          }}
        />
      </Row>
    </div>
  );
}


export function PrivacyPanel() {
  const t = workspaceFor(useLang()).set;
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const erase = () => {
    setBusy(true);
    toast({ kind: "success", title: t.erased(clearHistory()) });
    setBusy(false);
    setOpen(false);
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
            <Button variant="danger" loading={busy} onClick={erase}>{t.eraseConfirm}</Button>
            <Button variant="ghost" onClick={() => setOpen(false)}>{workspaceFor(useLang()).ws.cancel}</Button>
          </div>
        </Dialog>
      </Row>
      <Row title={t.onDevice} hint={t.onDeviceHint}>
        <Button
          variant="secondary"
          onClick={() => {
            eraseAll();
            toast({ kind: "neutral", title: t.clearedDevice });
          }}
        >
          <Smartphone aria-hidden="true" className="size-4" /> {t.clearDevice}
        </Button>
      </Row>
    </div>
  );
}
