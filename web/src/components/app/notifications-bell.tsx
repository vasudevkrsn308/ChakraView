"use client";

import { Bell } from "lucide-react";
import { Popover } from "radix-ui";
import { useEffect, useState } from "react";
import Link from "@/components/i18n/link";
import { useLang } from "@/components/i18n/lang-context";
import { useFormatTime } from "@/components/i18n/use-format-time";
import { accountExtrasFor } from "@/content/account-extras";
import { apiGet } from "@/lib/api/client";

type Activity = {
  alerts: { id: string; subject_label: string; created_at: string; report_id: string | null }[];
  account_events: { event: string; created_at: string }[];
};
type Item = { key: string; text: string; at: string; href: string; security: boolean };
const SEEN_KEY = "cv.notif.seen";

/** In-app notifications, built from the user's own /me/activity. Read state stays on this device. */
export function NotificationsBell() {
  const t = accountExtrasFor(useLang()).notif;
  const formatTime = useFormatTime();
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

  return (
    <Popover.Root
      onOpenChange={(open) => {
        if (!open && items[0]) {
          localStorage.setItem(SEEN_KEY, items[0].at);
          setSeen(items[0].at);
        }
      }}
    >
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={t.open(unread)}
          className="relative inline-flex size-10 items-center justify-center rounded-[var(--radius-control)] text-ink-700 hover:bg-paper-sunken hover:text-ink-900"
        >
          <Bell aria-hidden="true" className="size-5" />
          {unread > 0 && (
            <span aria-hidden="true" className="absolute top-1.5 right-1.5 min-w-4 rounded-full bg-risk-critical px-1 text-[0.6875rem] leading-4 font-medium text-white tabular-nums">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          aria-label={t.title}
          className="z-50 flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2 rounded-[var(--radius-card)] border border-line bg-surface p-3 shadow-[var(--shadow-float)]"
        >
          <h2 className="px-1 font-medium text-ink-900">{t.title}</h2>
          {items.length === 0 ? (
            <p className="px-1 text-sm text-ink-700">{t.empty}</p>
          ) : (
            <ul className="flex max-h-96 flex-col overflow-auto">
              {items.map((i) => (
                <li key={i.key}>
                  <Popover.Close asChild>
                    <Link href={i.href} className="flex flex-col rounded-[var(--radius-control)] px-2 py-2 hover:bg-paper-sunken">
                      <span className="flex items-center gap-2 text-sm text-ink-900">
                        {i.at > seen && <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-brand" />}
                        {i.text}
                      </span>
                      <span className="text-xs text-ink-500">
                        {formatTime(i.at)}
                        {i.security ? ` · ${t.note}` : ""}
                      </span>
                    </Link>
                  </Popover.Close>
                </li>
              ))}
            </ul>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
