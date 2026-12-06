"use client";

import { useEffect, useState } from "react";
import Link from "@/components/i18n/link";
import { useLang } from "@/components/i18n/lang-context";
import { useDict } from "@/components/i18n/use-dict";
import { ErrorState, Skeleton } from "@/components/ui/states";
import { CHECKUP_GROUPS, CHECKUP_RESULT_KEY, groupNamesFor, type CheckupResult } from "@/content/checkup";
import { commandCenterFor } from "@/content/command-center";
import { statsFor } from "@/content/stats";
import { HTML_LANG } from "@/i18n/config";
import { ApiError, apiGet } from "@/lib/api/client";

type Day = { danger: number; caution: number; clear: number; unknown: number };
type Activity = { days: Day[]; by_kind: Record<string, number> };
type Overview = { saved_reports: number; lessons_completed: number; lessons_total: number };

// Status colours carry risk meaning; every chart also has labels, values and a table view.
const RISK = [
  { key: "danger", color: "var(--risk-critical)" },
  { key: "caution", color: "var(--risk-medium)" },
  { key: "clear", color: "var(--risk-none)" },
  { key: "unknown", color: "var(--risk-unknown)" },
] as const;

function Card({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  const id = `stat-${title.replace(/\W+/g, "-")}`;
  return (
    <section aria-labelledby={id} className={`flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-5 ${className}`}>
      <h2 id={id} className="text-lg font-medium text-ink-900">{title}</h2>
      {children}
    </section>
  );
}

/** Legend-style rows: marker, label, value and a thin bar (bklit Legend pattern). */
function LegendBars({ rows }: { rows: { label: string; value: number; color: string }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="flex flex-col gap-3">
      {rows.map((r) => (
        <li key={r.label} className="flex flex-col gap-1.5">
          <span className="flex items-center gap-2 text-sm text-ink-900">
            <span aria-hidden="true" className="size-2.5 shrink-0 rounded-sm" style={{ background: r.color }} />
            <span className="flex-1">{r.label}</span>
            <span className="font-medium tabular-nums">{r.value}</span>
          </span>
          <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-paper-sunken">
            <span className="block h-full rounded-full" style={{ width: `${(r.value / max) * 100}%`, background: r.color }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Radar of habit areas (0–100). Labels sit outside the polygon; a table follows for exact values. */
function Radar({ values, labels }: { values: number[]; labels: string[] }) {
  const n = values.length;
  const size = 300;
  const c = size / 2;
  const r = 96;
  const pt = (i: number, v: number) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return [c + Math.cos(a) * r * v, c + Math.sin(a) * r * v] as const;
  };
  const poly = (v: (i: number) => number) => values.map((_, i) => pt(i, v(i)).join(",")).join(" ");
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto w-full max-w-[320px]" role="img" aria-label={labels.map((l, i) => `${l} ${values[i]}`).join(", ")}>
      {[0.25, 0.5, 0.75, 1].map((s) => (
        <polygon key={s} points={poly(() => s)} fill="none" stroke="var(--line)" strokeWidth="1" />
      ))}
      {values.map((_, i) => {
        const [x, y] = pt(i, 1);
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="var(--line)" strokeWidth="1" />;
      })}
      <polygon points={poly((i) => (values[i] ?? 0) / 100)} fill="color-mix(in srgb, var(--accent-teal) 22%, transparent)" stroke="var(--accent-teal)" strokeWidth="2" strokeLinejoin="round" />
      {values.map((v, i) => {
        const [x, y] = pt(i, v / 100);
        return <circle key={i} cx={x} cy={y} r="4" fill="var(--accent-teal)" stroke="var(--surface)" strokeWidth="2" />;
      })}
      {labels.map((l, i) => {
        const [x, y] = pt(i, 1.24);
        return (
          <text key={l} x={x} y={y} textAnchor={Math.abs(x - c) < 8 ? "middle" : x > c ? "start" : "end"} dominantBaseline="middle" fontSize="11" fill="var(--ink-700)">
            {l}
          </text>
        );
      })}
    </svg>
  );
}

export function Stats() {
  const lang = useLang();
  const t = statsFor(lang);
  const cc = commandCenterFor(lang);
  const kinds = useDict().dashboard.kinds as Record<string, string>;
  const [act, setAct] = useState<Activity | null>(null);
  const [ov, setOv] = useState<Overview | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [habits, setHabits] = useState<CheckupResult | null>(null);

  useEffect(() => {
    const ac = new AbortController();
    Promise.all([apiGet<Activity>("/me/activity", ac.signal), apiGet<Overview>("/me/overview", ac.signal)])
      .then(([a, o]) => {
        setAct(a);
        setOv(o);
      })
      .catch((e: unknown) => {
        if (!(e instanceof DOMException)) setError(e instanceof ApiError ? e : new ApiError("INTERNAL", cc.trend.empty, 0));
      });
    try {
      const raw = localStorage.getItem(CHECKUP_RESULT_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setHabits(JSON.parse(raw) as CheckupResult);
    } catch {
      /* nothing kept */
    }
    return () => ac.abort();
  }, [cc.trend.empty]);

  const head = (
    <div className="flex flex-col gap-1">
      <h1 tabIndex={-1} className="text-3xl font-medium text-ink-900 outline-none">{t.title}</h1>
      <p className="text-ink-700">{t.subtitle}</p>
    </div>
  );
  if (error) return <div className="flex flex-col gap-6">{head}<ErrorState body={error.message} requestId={error.requestId} /></div>;
  if (!act || !ov) return <div className="flex flex-col gap-6">{head}<Skeleton className="h-72" /></div>;

  const totals = RISK.map((r) => act.days.reduce((n, d) => n + d[r.key], 0));
  const all = totals.reduce((a, b) => a + b, 0);
  const groupNames = groupNamesFor(lang);
  const date = habits ? new Intl.DateTimeFormat(HTML_LANG[lang], { dateStyle: "medium" }).format(new Date(habits.at)) : "";

  return (
    <div className="flex flex-col gap-6">
      {head}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          [cc.metrics.checks, all, cc.metrics.last30],
          [cc.metrics.risky, totals[0] ?? 0, cc.metrics.last30],
          [cc.metrics.saved, ov.saved_reports, cc.metrics.allTime],
          [cc.metrics.lessons, ov.lessons_completed, cc.metrics.of(ov.lessons_total)],
        ].map(([label, value, note]) => (
          <div key={String(label)} className="flex flex-col gap-1 rounded-[var(--radius-card)] border border-line bg-surface p-5">
            <span className="text-sm text-ink-700">{label}</span>
            <span className="text-3xl font-medium text-ink-900 tabular-nums">{value}</span>
            <span className="text-xs text-ink-500">{note}</span>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={t.byRisk}>
          {all === 0 ? <p className="text-ink-700">{t.empty}</p> : <LegendBars rows={RISK.map((r, i) => ({ label: cc.trend[r.key], value: totals[i] ?? 0, color: r.color }))} />}
        </Card>
        <Card title={t.byKind}>
          {all === 0 ? (
            <p className="text-ink-700">{t.empty}</p>
          ) : (
            <LegendBars rows={Object.entries(act.by_kind).map(([k, v]) => ({ label: kinds[k] ?? k, value: v, color: "var(--ink-700)" }))} />
          )}
        </Card>

        <Card title={t.habits}>
          {habits ? (
            <>
              <Radar values={CHECKUP_GROUPS.map((g) => habits.groups[g] ?? 0)} labels={CHECKUP_GROUPS.map((g) => groupNames[g])} />
              <p className="text-xs text-ink-500">{t.habitsNote(date)}</p>
              <details className="text-sm text-ink-700">
                <summary className="cursor-pointer">{t.table}</summary>
                <table className="mt-2 w-full text-left tabular-nums">
                  <thead>
                    <tr><th className="py-1 font-medium">{t.area}</th><th className="py-1 font-medium">{t.score}</th></tr>
                  </thead>
                  <tbody>
                    {CHECKUP_GROUPS.map((g) => (
                      <tr key={g} className="border-t border-line"><td className="py-1">{groupNames[g]}</td><td className="py-1">{habits.groups[g]}</td></tr>
                    ))}
                    <tr className="border-t border-line font-medium"><td className="py-1">{t.total}</td><td className="py-1">{habits.score}</td></tr>
                  </tbody>
                </table>
              </details>
            </>
          ) : (
            <div className="flex flex-col items-start gap-3">
              <p className="text-ink-700">{t.habitsEmpty}</p>
              <Link href="/checkup" className="font-medium text-brand underline underline-offset-2">{t.takeCheckup}</Link>
            </div>
          )}
        </Card>

        <Card title={t.learning}>
          <p className="text-ink-900">{t.lessons(ov.lessons_completed, ov.lessons_total)}</p>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={ov.lessons_total}
            aria-valuenow={ov.lessons_completed}
            aria-label={t.learning}
            className="h-2 overflow-hidden rounded-full bg-paper-sunken"
          >
            <div className="h-full rounded-full bg-[var(--accent-teal)]" style={{ width: `${(ov.lessons_completed / Math.max(1, ov.lessons_total)) * 100}%` }} />
          </div>
        </Card>
      </div>
    </div>
  );
}
