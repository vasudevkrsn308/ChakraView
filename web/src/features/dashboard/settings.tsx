"use client";

import { Download } from "lucide-react";
import Link from "@/components/i18n/link";
import { useLang } from "@/components/i18n/lang-context";
import { useDict } from "@/components/i18n/use-dict";
import { Button } from "@/components/ui/button";
import { accountExtrasFor } from "@/content/account-extras";
import { profileFor } from "@/content/profile";
import { workspaceFor } from "@/content/workspace";
import { exportAll } from "@/lib/device-store";
import { ProfileName } from "./profile-name";
import { AppearancePanel, LanguagePanel, NotificationsPanel, PrivacyPanel } from "./settings-panels";

function Section({ title, children, id, anchor }: { title: string; children: React.ReactNode; id: string; anchor: string }) {
  return (
    <section id={anchor} aria-labelledby={id} className="flex scroll-mt-24 flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-6">
      <h2 id={id} className="text-xl font-medium text-ink-900">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Settings centre. No accounts: everything here applies to this device (owner, 2026-12-06). */
export function Settings() {
  const dict = useDict();
  const lang = useLang();
  const t = dict.settings;
  const w = workspaceFor(lang).set;
  const nav = [
    ["profile", w.sections.profile],
    ["appearance", w.sections.appearance],
    ["language", w.sections.language],
    ["notifications", w.sections.notifications],
    ["privacy", w.sections.privacy],
  ] as const;

  const download = () => {
    const blob = new Blob([exportAll()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "chakraview-my-data.json";
    a.click();
    URL.revokeObjectURL(url);
  };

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
            {w.title}
          </h1>
          <p className="text-ink-700">{w.onDeviceHint}</p>
        </div>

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
          <p className="text-ink-700">{w.exportHint}</p>
          <Button variant="secondary" className="w-fit" onClick={download}>
            <Download aria-hidden="true" className="size-4" /> {t.download}
          </Button>
          <PrivacyPanel />
        </Section>
      </div>
    </div>
  );
}
