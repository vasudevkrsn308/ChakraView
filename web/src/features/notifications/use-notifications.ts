"use client";

import { useCallback, useState } from "react";
import { useLang } from "@/components/i18n/lang-context";
import { useDict } from "@/components/i18n/use-dict";
import { accountExtrasFor } from "@/content/account-extras";
import { activity, getPrefs, useDeviceStore } from "@/lib/device-store";
import { subjectText } from "@/lib/subject-text";

export type Notice = { key: string; text: string; at: string; href: string; security: boolean };
const SEEN_KEY = "cv.notif.seen";

/**
 * In-app notifications from this device's history: high and critical results from the last 90
 * days (no accounts, so no account events). Read state stays on this device; `enabled` follows the
 * "In-app notifications" setting.
 */
export function useNotifications(limit = 15) {
  const t = accountExtrasFor(useLang()).notif;
  const dict = useDict();
  const items = useDeviceStore(
    () =>
      activity(90).alerts.slice(0, limit).map((x) => ({
        key: x.id,
        text: t.risky(subjectText(x, dict)),
        at: x.created_at,
        href: x.report_id ? `/dashboard/report?id=${x.report_id}` : "/dashboard/history",
        security: false,
      })),
    null as Notice[] | null,
  );
  const enabled = useDeviceStore(() => getPrefs().notify_in_app, true);
  const [seen, setSeen] = useState(() => (typeof window === "undefined" ? "" : localStorage.getItem(SEEN_KEY) ?? ""));

  const markAll = useCallback(() => {
    const top = items?.[0]?.at;
    if (!top) return;
    localStorage.setItem(SEEN_KEY, top);
    setSeen(top);
  }, [items]);

  const unread = enabled ? (items ?? []).filter((i) => i.at > seen).length : 0;
  return { items, enabled, seen, unread, markAll };
}
