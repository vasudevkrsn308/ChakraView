"use client";

import { useCallback, useEffect, useState } from "react";
import { useLang } from "@/components/i18n/lang-context";
import { accountExtrasFor } from "@/content/account-extras";
import { apiGet } from "@/lib/api/client";

type Activity = {
  alerts: { id: string; subject_label: string; created_at: string; report_id: string | null }[];
  account_events: { event: string; created_at: string }[];
};
export type Notice = { key: string; text: string; at: string; href: string; security: boolean };
const SEEN_KEY = "cv.notif.seen";

/**
 * In-app notifications from the user's own /me/activity (risky results + account security events).
 * Read state stays on this device. `enabled` follows the "In-app notifications" setting.
 */
export function useNotifications(limit = 15) {
  const t = accountExtrasFor(useLang()).notif;
  const [items, setItems] = useState<Notice[] | null>(null);
  const [enabled, setEnabled] = useState(true);
  const [seen, setSeen] = useState(() => (typeof window === "undefined" ? "" : localStorage.getItem(SEEN_KEY) ?? ""));

  useEffect(() => {
    const ac = new AbortController();
    const events: Record<string, string> = {
      "auth.login.failure": t.failedLogin,
      "auth.password.changed": t.pwChanged,
      "auth.password.reset": t.pwReset,
      "session.revoked": t.deviceOut,
    };
    Promise.all([apiGet<Activity>("/me/activity?days=90", ac.signal), apiGet<{ notify_in_app: boolean }>("/me/preferences", ac.signal)])
      .then(([a, p]) => {
        setEnabled(p.notify_in_app);
        const list: Notice[] = [
          ...a.alerts.map((x) => ({ key: `a${x.id}`, text: t.risky(x.subject_label), at: x.created_at, href: x.report_id ? `/dashboard/report?id=${x.report_id}` : "/dashboard/history", security: false })),
          ...a.account_events.filter((e) => events[e.event]).map((e, i) => ({ key: `e${i}${e.created_at}`, text: events[e.event] ?? e.event, at: e.created_at, href: "/settings#security", security: true })),
        ];
        setItems(list.sort((x, y) => y.at.localeCompare(x.at)).slice(0, limit));
      })
      .catch(() => setItems([]));
    const onPrefs = (e: Event) => setEnabled((e as CustomEvent<{ notify_in_app: boolean }>).detail.notify_in_app);
    window.addEventListener("cv:prefs", onPrefs);
    return () => {
      ac.abort();
      window.removeEventListener("cv:prefs", onPrefs);
    };
  }, [t, limit]);

  const markAll = useCallback(() => {
    const top = items?.[0]?.at;
    if (!top) return;
    localStorage.setItem(SEEN_KEY, top);
    setSeen(top);
  }, [items]);

  const unread = enabled ? (items ?? []).filter((i) => i.at > seen).length : 0;
  return { items, enabled, seen, unread, markAll };
}
