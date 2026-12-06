"use client";

import { useEffect, useState } from "react";
import Link from "@/components/i18n/link";
import { useLang } from "@/components/i18n/lang-context";
import { useDict } from "@/components/i18n/use-dict";
import { useFormatTime } from "@/components/i18n/use-format-time";
import { RiskBadge } from "@/components/report/risk-badge";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/states";
import { historyFor } from "@/content/history";
import { useToast } from "@/components/ui/toast";
import type { Classification } from "@/lib/api/assessment";
import { ApiError, apiGet, apiRequest } from "@/lib/api/client";

type Scan = { id: string; input_kind: string; classification: Classification; subject_label: string; created_at: string; report_id: string | null };
type RiskFilter = "all" | "risky" | "clear" | "unsure";
const KINDS = ["all", "url", "message", "qr", "call"] as const;

function group(c: Classification): Exclude<RiskFilter, "all"> {
  if (c === "critical" || c === "high") return "risky";
  if (c === "no_known_threat") return "clear";
  return "unsure";
}

export function History() {
  const t = historyFor(useLang());
  const kindLabel = useDict().dashboard.kinds as Record<string, string>;
  const formatTime = useFormatTime();
  const [scans, setScans] = useState<Scan[] | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [kind, setKind] = useState<(typeof KINDS)[number]>("all");
  const [risk, setRisk] = useState<RiskFilter>("all");
  const [confirming, setConfirming] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const toast = useToast();

  useEffect(() => {
    const ac = new AbortController();
    apiGet<Scan[]>("/scans?limit=100", ac.signal)
      .then(setScans)
      .catch((e: unknown) => {
        if (!(e instanceof DOMException)) setError(e instanceof ApiError ? e : new ApiError("INTERNAL", t.failed, 0));
      });
    return () => ac.abort();
  }, [t.failed]);

  async function remove(id: string) {
    try {
      await apiRequest<void>("DELETE", `/scans/${id}`);
      setScans((s) => s?.filter((x) => x.id !== id) ?? null);
      setStatus("");
      toast({ kind: "neutral", title: t.removed });
    } catch (e) {
      setStatus(e instanceof ApiError ? e.message : t.failed);
    }
    setConfirming(null);
  }

  const shown = (scans ?? []).filter((s) => (kind === "all" || s.input_kind === kind) && (risk === "all" || group(s.classification) === risk));
  const select = "h-10 rounded-[var(--radius-control)] border border-line bg-surface px-3 text-ink-900";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 tabIndex={-1} className="text-3xl font-medium text-ink-900 outline-none">{t.title}</h1>
        <p className="text-ink-700">{t.subtitle}</p>
      </div>
      <p role="status" className="text-sm text-ink-700 empty:hidden">{status}</p>

      {error ? (
        <ErrorState title={t.failed} body={error.message} requestId={error.requestId} />
      ) : !scans ? (
        <Skeleton className="h-64" />
      ) : scans.length === 0 ? (
        <EmptyState title={t.empty} body="" action={<Link href="/check" className="font-medium text-brand underline underline-offset-2">{t.checkNow}</Link>} />
      ) : (
        <>
          <div className="flex flex-wrap gap-4">
            <label className="flex flex-col gap-1 text-sm text-ink-700">
              {t.kind}
              <select className={select} value={kind} onChange={(e) => setKind(e.target.value as (typeof KINDS)[number])}>
                {KINDS.map((k) => <option key={k} value={k}>{k === "all" ? t.all : kindLabel[k]}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm text-ink-700">
              {t.risk}
              <select className={select} value={risk} onChange={(e) => setRisk(e.target.value as RiskFilter)}>
                {(["all", "risky", "unsure", "clear"] as const).map((r) => <option key={r} value={r}>{t[r]}</option>)}
              </select>
            </label>
          </div>
          {shown.length === 0 ? (
            <p className="text-ink-700">{t.emptyFiltered}</p>
          ) : (
            <ul className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-surface">
              {shown.map((s) => (
                <li key={s.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <span className="flex min-w-0 flex-col">
                    <span className="font-medium break-words text-ink-900">{kindLabel[s.input_kind] ?? s.input_kind} · {s.subject_label}</span>
                    <time dateTime={s.created_at} className="text-sm text-ink-500">{formatTime(s.created_at)}</time>
                  </span>
                  <span className="flex flex-wrap items-center gap-3">
                    <RiskBadge classification={s.classification} />
                    {s.report_id && (
                      <Link href={`/dashboard/report?id=${s.report_id}`} className="text-sm font-medium text-brand underline underline-offset-2">{t.open}</Link>
                    )}
                    {confirming === s.id ? (
                      <span className="flex items-center gap-2 text-sm">
                        <span className="text-ink-700">{t.confirm}</span>
                        <button type="button" onClick={() => void remove(s.id)} className="rounded-[var(--radius-control)] border border-risk-high px-2 py-1 font-medium text-risk-high">{t.remove}</button>
                        <button type="button" onClick={() => setConfirming(null)} className="rounded-[var(--radius-control)] border border-line px-2 py-1 text-ink-900">{t.cancel}</button>
                      </span>
                    ) : (
                      <button type="button" onClick={() => setConfirming(s.id)} className="text-sm text-ink-700 underline underline-offset-2">{t.remove}</button>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {scans.length >= 100 && <p className="text-sm text-ink-500">{t.limit}</p>}
        </>
      )}
    </div>
  );
}
