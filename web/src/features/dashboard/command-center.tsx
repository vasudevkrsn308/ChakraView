"use client";

import { useEffect, useState } from "react";
import Link from "@/components/i18n/link";
import { useLang } from "@/components/i18n/lang-context";
import { useDict } from "@/components/i18n/use-dict";
import { useFormatTime } from "@/components/i18n/use-format-time";
import { RiskBadge } from "@/components/report/risk-badge";
import { Skeleton } from "@/components/ui/states";
import { commandCenterFor } from "@/content/command-center";
import type { Classification } from "@/lib/api/assessment";
import { apiGet } from "@/lib/api/client";

type Day = { date: string; danger: number; caution: number; clear: number; unknown: number };
type Activity = {
  days: Day[];
  by_kind: Record<string, number>;
  alerts: { id: string; subject_label: string; classification: Classification; input_kind: string; created_at: string; report_id: string | null }[];
  account_events: { event: string; created_at: string; device: string | null }[];
};

// Status colours (reserved meaning), always shown with a legend and a table view, never colour alone.
const SERIES = [
  { key: "danger", color: "var(--risk-critical)" },
  { key: "caution", color: "var(--risk-medium)" },
  { key: "clear", color: "var(--risk-none)" },
  { key: "unknown", color: "var(--risk-unknown)" },
] as const;

/** Real numbers from GET /me/activity only. Renders nothing extra if the request fails. */
export function CommandCenter() {
  const cc = commandCenterFor(useLang());
  const kindLabel = useDict().dashboard.kinds as Record<string, string>;
  const formatTime = useFormatTime();
  const [data, setData] = useState<Activity | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const ac = new AbortController();
    apiGet<Activity>("/me/activity", ac.signal)
      .then(setData)
      .catch((e: unknown) => {
        if (!(e instanceof DOMException)) setFailed(true);
      });
    return () => ac.abort();
  }, []);

  if (failed) return null;
  if (!data) return <Skeleton className="h-64" />;

  const totals = data.days.map((d) => d.danger + d.caution + d.clear + d.unknown);
  const max = Math.max(1, ...totals);
  const any = totals.some((n) => n > 0);
  const kinds = Object.entries(data.by_kind).filter(([, n]) => n > 0);
  const kindMax = Math.max(1, ...kinds.map(([, n]) => n));
  const card = "flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-5";
  const W = 30 * 12;
  const H = 120;

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <section aria-labelledby="trend-h" className={`${card} lg:col-span-2`}>
        <h2 id="trend-h" className="text-lg font-medium text-ink-900">{cc.trend.title}</h2>
        {!any ? (
          <p className="text-ink-700">{cc.trend.empty}</p>
        ) : (
          <>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-700">
              {SERIES.map((s) => (
                <li key={s.key} className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className="size-2.5 rounded-sm" style={{ background: s.color }} />
                  {cc.trend[s.key]}
                </li>
              ))}
            </ul>
            <svg viewBox={`0 0 ${W} ${H}`} className="h-40 w-full" preserveAspectRatio="none" role="img" aria-label={cc.trend.caption}>
              <line x1="0" x2={W} y1={H - 0.5} y2={H - 0.5} stroke="var(--line)" />
              {data.days.map((d, i) => {
                let y = H;
                return (
                  <g key={d.date}>
                    <title>{`${d.date}: ${totals[i]}`}</title>
                    <rect x={i * 12} y="0" width="12" height={H} fill="transparent" />
                    {SERIES.map((s) => {
                      const v = d[s.key];
                      if (!v) return null;
                      const h = (v / max) * (H - 4);
                      y -= h;
                      return <rect key={s.key} x={i * 12 + 2} y={y + 1} width="8" height={Math.max(h - 2, 1)} rx="1.5" fill={s.color} />;
                    })}
                  </g>
                );
              })}
            </svg>
            <details className="text-sm text-ink-700">
              <summary className="cursor-pointer">{cc.trend.caption}</summary>
              <div className="mt-2 max-h-56 overflow-auto">
                <table className="w-full text-left tabular-nums">
                  <thead>
                    <tr>
                      <th className="py-1 pr-3 font-medium">{cc.trend.day}</th>
                      {SERIES.map((s) => <th key={s.key} className="py-1 pr-3 font-medium">{cc.trend[s.key]}</th>)}
                      <th className="py-1 font-medium">{cc.trend.total}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.days.map((d, i) => totals[i] > 0 && (
                      <tr key={d.date} className="border-t border-line">
                        <td className="py-1 pr-3">{d.date}</td>
                        {SERIES.map((s) => <td key={s.key} className="py-1 pr-3">{d[s.key]}</td>)}
                        <td className="py-1">{totals[i]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </>
        )}
        <p className="text-xs text-ink-500">{cc.source}</p>
      </section>

      <section aria-labelledby="kinds-h" className={card}>
        <h2 id="kinds-h" className="text-lg font-medium text-ink-900">{cc.kinds.title}</h2>
        {kinds.length === 0 ? (
          <p className="text-ink-700">{cc.kinds.empty}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {kinds.map(([k, n]) => (
              <li key={k} className="flex flex-col gap-1">
                <span className="flex justify-between text-sm text-ink-900">
                  <span>{kindLabel[k] ?? k}</span>
                  <span className="tabular-nums">{n}</span>
                </span>
                <span aria-hidden="true" className="h-1.5 rounded-full bg-brand" style={{ width: `${(n / kindMax) * 100}%` }} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="alerts-h" className={`${card} lg:col-span-2`}>
        <div className="flex flex-col">
          <h2 id="alerts-h" className="text-lg font-medium text-ink-900">{cc.alerts.title}</h2>
          <p className="text-sm text-ink-500">{cc.alerts.note}</p>
        </div>
        {data.alerts.length === 0 ? (
          <p className="text-ink-700">{cc.alerts.empty}</p>
        ) : (
          <ul className="divide-y divide-line">
            {data.alerts.map((a) => (
              <li key={a.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="flex min-w-0 flex-col">
                  <span className="font-medium break-words text-ink-900">{kindLabel[a.input_kind] ?? a.input_kind} · {a.subject_label}</span>
                  <time dateTime={a.created_at} className="text-sm text-ink-500">{formatTime(a.created_at)}</time>
                </span>
                <span className="flex items-center gap-3">
                  <RiskBadge classification={a.classification} />
                  {a.report_id ? (
                    <Link href={`/dashboard/report?id=${a.report_id}`} className="text-sm font-medium text-brand underline underline-offset-2">{cc.alerts.open}</Link>
                  ) : (
                    <Link href="/check" className="text-sm font-medium text-brand underline underline-offset-2">{cc.alerts.recheck}</Link>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="acct-h" className={card}>
        <h2 id="acct-h" className="text-lg font-medium text-ink-900">{cc.account.title}</h2>
        {data.account_events.length === 0 ? (
          <p className="text-ink-700">{cc.account.empty}</p>
        ) : (
          <ol className="flex flex-col gap-3">
            {data.account_events.map((e, i) => (
              <li key={`${e.event}-${e.created_at}-${i}`} className="flex flex-col border-l-2 border-line pl-3">
                <span className="text-sm font-medium text-ink-900">{cc.account.events[e.event] ?? e.event}</span>
                <span className="text-xs text-ink-500">
                  <time dateTime={e.created_at}>{formatTime(e.created_at)}</time>
                  {e.device ? ` · ${e.device}` : ""}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
