"use client";

import { Bell, CheckCheck, Clock, ShieldAlert, Siren, type LucideIcon } from "lucide-react";
import { Popover } from "radix-ui";
import { useEffect, useState } from "react";
import Link from "@/components/i18n/link";
import { useLang } from "@/components/i18n/lang-context";
import { accountExtrasFor } from "@/content/account-extras";
import { HTML_LANG } from "@/i18n/config";
import { apiGet } from "@/lib/api/client";
import { cn } from "@/lib/cn";

type Activity = {
  alerts: { id: string; subject_label: string; created_at: string; report_id: string | null }[];
  account_events: { event: string; created_at: string }[];
};
type Item = { key: string; text: string; at: string; href: string; security: boolean };
const SEEN_KEY = "cv.notif.seen";

/** "12 min ago" in the page language. */
function ago(iso: string, locale: string): string {
  const s = Math.round((Date.parse(iso) - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: "short" });
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [["day", 86400], ["hour", 3600], ["minute", 60]];
  for (const [unit, size] of steps) if (Math.abs(s) >= size) return rtf.format(Math.round(s / size), unit);
  return rtf.format(0, "minute");
}

/**
 * In-app notifications (UI_UPGRADE_PROMPT.md §5), built from the user's own /me/activity: risky
 * check results and important account events. Read state stays on this device.
 */
export function NotificationsBell() {
  const lang = useLang();
  const t = accountExtrasFor(lang).notif;
  const [items, setItems] = useState<Item[]>([]);
  const [seen, setSeen] = useState(() => (typeof window === "undefined" ? "" : localStorage.getItem(SEEN_KEY) ?? ""));

  useEffect(() => {
    const ac = new AbortController();
    const events: Record<string, string> = {
      "auth.login.failure": t.failedLogin,
      "auth.password.changed": t.pwChanged,
      "auth.password.reset": t.pwReset,
      "session.revoked": t.deviceOut,
    };
    apiGet<Activity>("/me/activity", ac.signal)
      .then((a) => {
        const list: Item[] = [
          ...a.alerts.map((x) => ({ key: `a${x.id}`, text: t.risky(x.subject_label), at: x.created_at, href: x.report_id ? `/dashboard/report?id=${x.report_id}` : "/dashboard/history", security: false })),
          ...a.account_events.filter((e) => events[e.event]).map((e, i) => ({ key: `e${i}${e.created_at}`, text: events[e.event], at: e.created_at, href: "/settings", security: true })),
        ];
        setItems(list.sort((x, y) => y.at.localeCompare(x.at)).slice(0, 15));
      })
      .catch(() => undefined);
    return () => ac.abort();
  }, [t]);

  const unread = items.filter((i) => i.at > seen).length;
  const markAll = () => {
    if (!items[0]) return;
    localStorage.setItem(SEEN_KEY, items[0].at);
    setSeen(items[0].at);
  };

  return (
    <Popover.Root onOpenChange={(open) => !open && markAll()}>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={t.open(unread)}
          className="group relative inline-flex size-10 items-center justify-center rounded-xl border border-line text-ink-700 transition-all hover:bg-paper-sunken hover:text-ink-900 active:scale-95"
        >
          <Bell aria-hidden="true" className="size-[18px] transition-transform group-hover:scale-110" />
          {unread > 0 && (
            <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 min-w-5 rounded-full bg-risk-critical px-1 text-center text-[0.6875rem] leading-5 font-semibold text-white tabular-nums">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={10}
          aria-label={t.title}
          className="z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-float)] data-[state=open]:animate-[toast-in_220ms_var(--ease-out)]"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line bg-paper-sunken/60 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <h2 className="text-sm font-semibold text-ink-900">{t.title}</h2>
              {unread > 0 && (
                <span className="rounded-full border border-[color-mix(in_srgb,var(--risk-medium)_30%,transparent)] bg-[color-mix(in_srgb,var(--risk-medium)_12%,transparent)] px-1.5 py-0.5 text-[0.625rem] leading-none font-bold text-risk-medium">
                  {t.fresh(unread)}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={markAll}
              title={t.markAll}
              aria-label={t.markAll}
              className="inline-flex size-7 items-center justify-center rounded-lg text-ink-500 transition-colors hover:bg-paper-sunken hover:text-[var(--accent-teal)]"
            >
              <CheckCheck aria-hidden="true" className="size-3.5" />
            </button>
          </div>

          {items.length === 0 ? (
            <p className="px-4 py-6 text-sm text-ink-700">{t.empty}</p>
          ) : (
            <ul className="flex max-h-96 flex-col gap-1.5 overflow-auto p-2">
              {items.map((i) => {
                const fresh = i.at > seen;
                const Icon: LucideIcon = i.security ? ShieldAlert : Siren;
                return (
                  <li key={i.key}>
                    <Popover.Close asChild>
                      <Link
                        href={i.href}
                        className={cn(
                          "group flex items-start gap-3 rounded-2xl border px-3 py-2.5 transition-colors",
                          fresh ? "border-line bg-paper-sunken/60" : "border-transparent hover:border-line hover:bg-paper-sunken/60",
                        )}
                      >
                        <span
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105",
                            i.security ? "bg-[color-mix(in_srgb,var(--risk-medium)_14%,transparent)] text-risk-medium" : "bg-[color-mix(in_srgb,var(--risk-critical)_14%,transparent)] text-risk-critical",
                          )}
                        >
                          <Icon aria-hidden="true" className="size-4" />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="line-clamp-2 text-[0.8125rem] leading-tight font-semibold text-ink-900">{i.text}</span>
                          <span className="mt-1 flex items-center justify-between gap-2 text-[0.6875rem] text-ink-500">
                            <span>{i.security ? t.catSecurity : t.catResult}</span>
                            <span className="flex items-center gap-1">
                              <Clock aria-hidden="true" className="size-3" />
                              <time dateTime={i.at}>{ago(i.at, HTML_LANG[lang])}</time>
                            </span>
                          </span>
                          {i.security && <span className="mt-0.5 text-[0.6875rem] text-ink-500">{t.note}</span>}
                        </span>
                        {fresh && <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-risk-critical" />}
                      </Link>
                    </Popover.Close>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="border-t border-line p-3">
            <Popover.Close asChild>
              <Link
                href="/dashboard/history"
                className="flex h-9 w-full items-center justify-center rounded-xl border border-line text-xs font-semibold text-ink-700 transition-all hover:text-ink-900 active:scale-95"
              >
                {t.viewAll}
              </Link>
            </Popover.Close>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
