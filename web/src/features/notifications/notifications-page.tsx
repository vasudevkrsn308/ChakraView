"use client";

import { CheckCheck, ShieldAlert, Siren } from "lucide-react";
import { useState } from "react";
import Link from "@/components/i18n/link";
import { useLang } from "@/components/i18n/lang-context";
import { ago } from "@/components/app/notifications-bell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/states";
import { accountExtrasFor } from "@/content/account-extras";
import { workspaceFor } from "@/content/workspace";
import { HTML_LANG } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { useNotifications } from "./use-notifications";

type Filter = "all" | "unread" | "security" | "results";

/** Full notifications page: filters, mark all read, link to notification settings. */
export function NotificationsPage() {
  const lang = useLang();
  const t = workspaceFor(lang).notif;
  const n = accountExtrasFor(lang).notif;
  const { items, enabled, seen, unread, markAll } = useNotifications(100);
  const [filter, setFilter] = useState<Filter>("all");
  const rows = (items ?? []).filter((i) =>
    filter === "unread" ? i.at > seen : filter === "security" ? i.security : filter === "results" ? !i.security : true,
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 tabIndex={-1} className="text-3xl font-medium text-ink-900 outline-none">{t.title}</h1>
          <p className="text-ink-700">{t.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={markAll} disabled={unread === 0}>
            <CheckCheck aria-hidden="true" className="size-4" /> {n.markAll}
          </Button>
          <Button asChild variant="ghost">
            <Link href="/settings#notifications">{t.settings}</Link>
          </Button>
        </div>
      </div>

      {!enabled && <p className="rounded-[var(--radius-card)] border border-risk-medium bg-surface p-4 text-sm text-ink-900">{t.off}</p>}

      <div role="radiogroup" aria-label={t.title} className="flex flex-wrap gap-2">
        {(["all", "unread", "security", "results"] as const).map((f) => (
          <button
            key={f}
            type="button"
            role="radio"
            aria-checked={filter === f}
            onClick={() => setFilter(f)}
            className={cn(
              "h-9 rounded-full border px-4 text-sm font-medium transition-colors",
              filter === f ? "border-ink-900 bg-ink-900 text-[var(--surface)]" : "border-line text-ink-700 hover:text-ink-900",
            )}
          >
            {t[f]}
          </button>
        ))}
      </div>

      {items === null ? (
        <Skeleton className="h-64" />
      ) : rows.length === 0 ? (
        <p className="rounded-[var(--radius-card)] border border-dashed border-line p-8 text-center text-ink-700">{n.empty}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {rows.map((i) => {
            const fresh = enabled && i.at > seen;
            const Icon = i.security ? ShieldAlert : Siren;
            return (
              <li key={i.key}>
                <Link href={i.href} className={cn("flex items-start gap-3 rounded-[var(--radius-card)] border px-4 py-3 transition-colors hover:border-ink-700", fresh ? "border-line-strong bg-surface" : "border-line bg-surface/60")}>
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-xl",
                      i.security ? "bg-[color-mix(in_srgb,var(--risk-medium)_14%,transparent)] text-risk-medium" : "bg-[color-mix(in_srgb,var(--risk-critical)_14%,transparent)] text-risk-critical",
                    )}
                  >
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="font-medium text-ink-900">{i.text}</span>
                    <span className="text-xs text-ink-500">
                      {i.security ? n.catSecurity : n.catResult} · <time dateTime={i.at}>{ago(i.at, HTML_LANG[lang])}</time>
                      {i.security ? ` · ${n.note}` : ""}
                    </span>
                  </span>
                  {fresh && <span aria-hidden="true" className="mt-2 size-2 shrink-0 rounded-full bg-risk-critical" />}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
