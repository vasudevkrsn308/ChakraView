"use client";

import { ArrowRight, CircleCheck, Circle, Search } from "lucide-react";
import { useMemo, useState } from "react";
import Link from "@/components/i18n/link";
import { useLang } from "@/components/i18n/lang-context";
import { useDict } from "@/components/i18n/use-dict";
import { useFormatTime } from "@/components/i18n/use-format-time";
import { RiskBadge } from "@/components/report/risk-badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { workspaceFor } from "@/content/workspace";
import { ApiError, apiRequest } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { RISK_ORDER, riskGroup, type Report, type Scan, type Task } from "./data";

const control = "h-10 rounded-[var(--radius-control)] border border-line bg-surface px-3 text-sm text-ink-900";
type Sort = "newest" | "oldest" | "riskiest";

function sortBy<T extends { created_at: string; classification: Scan["classification"] }>(rows: T[], sort: Sort): T[] {
  return [...rows].sort((a, b) =>
    sort === "riskiest"
      ? RISK_ORDER[b.classification] - RISK_ORDER[a.classification] || b.created_at.localeCompare(a.created_at)
      : sort === "oldest"
        ? a.created_at.localeCompare(b.created_at)
        : b.created_at.localeCompare(a.created_at),
  );
}

function Toolbar({ q, setQ, sort, setSort, children }: { q: string; setQ: (v: string) => void; sort: Sort; setSort: (v: Sort) => void; children?: React.ReactNode }) {
  const t = workspaceFor(useLang()).ws;
  return (
    <div className="flex flex-wrap items-end gap-3">
      <label className="relative flex min-w-48 flex-1 flex-col gap-1 text-xs text-ink-700">
        {t.search}
        <Search aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 size-4 text-ink-500" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} className={cn(control, "pl-9")} />
      </label>
      {children}
      <label className="flex flex-col gap-1 text-xs text-ink-700">
        {t.sort}
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={control}>
          <option value="newest">{t.newest}</option>
          <option value="oldest">{t.oldest}</option>
          <option value="riskiest">{t.riskiest}</option>
        </select>
      </label>
    </div>
  );
}

/** Your checks: search, filter by type and result, sort. */
export function ChecksList({ scans }: { scans: Scan[] }) {
  const t = workspaceFor(useLang()).ws;
  const kinds = useDict().dashboard.kinds as Record<string, string>;
  const formatTime = useFormatTime();
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("all");
  const [risk, setRisk] = useState("all");
  const [sort, setSort] = useState<Sort>("newest");
  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    return sortBy(
      scans.filter(
        (s) => (!n || s.subject_label.toLowerCase().includes(n)) && (kind === "all" || s.input_kind === kind) && (risk === "all" || riskGroup(s.classification) === risk),
      ),
      sort,
    );
  }, [scans, q, kind, risk, sort]);
  return (
    <div className="flex flex-col gap-4">
      <Toolbar q={q} setQ={setQ} sort={sort} setSort={setSort}>
        <label className="flex flex-col gap-1 text-xs text-ink-700">
          {t.kind}
          <select value={kind} onChange={(e) => setKind(e.target.value)} className={control}>
            <option value="all">{t.all}</option>
            {["url", "message", "qr", "call"].map((k) => <option key={k} value={k}>{kinds[k]}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-ink-700">
          {t.result}
          <select value={risk} onChange={(e) => setRisk(e.target.value)} className={control}>
            <option value="all">{t.all}</option>
            <option value="risky">{t.risky}</option>
            <option value="unsure">{t.unsure}</option>
            <option value="clear">{t.clear}</option>
          </select>
        </label>
      </Toolbar>
      {scans.length === 0 ? (
        <Empty text={t.noChecks} href="/check" cta={t.go} />
      ) : rows.length === 0 ? (
        <p className="text-sm text-ink-700">{t.noMatch}</p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface">
          {rows.map((s) => (
            <li key={s.id}>
              <Link
                href={s.report_id ? `/dashboard/report?id=${s.report_id}` : `/check/${s.input_kind === "url" ? "link" : s.input_kind}`}
                className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-paper-sunken"
              >
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-medium text-ink-900">{kinds[s.input_kind] ?? s.input_kind} · {s.subject_label}</span>
                  <time dateTime={s.created_at} className="text-xs text-ink-500">{formatTime(s.created_at)}</time>
                </span>
                <RiskBadge classification={s.classification} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Saved reports ("projects"): search, sort, open, delete. */
export function ReportsList({ reports, onChange }: { reports: Report[]; onChange: (r: Report[]) => void }) {
  const t = workspaceFor(useLang()).ws;
  const kinds = useDict().dashboard.kinds as Record<string, string>;
  const formatTime = useFormatTime();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  const [confirming, setConfirming] = useState<string | null>(null);
  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    return sortBy(reports.filter((r) => !n || r.title.toLowerCase().includes(n)), sort);
  }, [reports, q, sort]);

  const remove = async (id: string) => {
    try {
      await apiRequest<void>("DELETE", `/reports/${id}`);
      onChange(reports.filter((r) => r.id !== id));
      toast({ kind: "neutral", title: t.removed });
    } catch (e) {
      toast({ kind: "danger", title: e instanceof ApiError ? e.message : t.noMatch });
    }
    setConfirming(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <Toolbar q={q} setQ={setQ} sort={sort} setSort={setSort} />
      {reports.length === 0 ? (
        <Empty text={t.noReports} href="/check" cta={t.go} />
      ) : rows.length === 0 ? (
        <p className="text-sm text-ink-700">{t.noMatch}</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-4">
              <RiskBadge classification={r.classification} />
              <span className="font-medium break-words text-ink-900">{r.title}</span>
              <span className="text-xs text-ink-500">
                {kinds[r.input_kind] ?? r.input_kind} · <time dateTime={r.created_at}>{formatTime(r.created_at)}</time>
              </span>
              <span className="mt-auto flex flex-wrap items-center gap-2">
                <Button asChild size="md" variant="secondary">
                  <Link href={`/dashboard/report?id=${r.id}`}>{t.open2}</Link>
                </Button>
                {confirming === r.id ? (
                  <>
                    <Button size="md" variant="danger-soft" onClick={() => void remove(r.id)}>{t.confirm}</Button>
                    <Button size="md" variant="ghost" onClick={() => setConfirming(null)}>{t.cancel}</Button>
                  </>
                ) : (
                  <Button size="md" variant="ghost" onClick={() => setConfirming(r.id)}>{t.remove}</Button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Safety to-dos (open or done). */
export function TaskList({ tasks, done }: { tasks: Task[]; done: boolean }) {
  const t = workspaceFor(useLang()).ws;
  const rows = tasks.filter((x) => x.done === done);
  if (rows.length === 0) return <p className="rounded-[var(--radius-card)] border border-dashed border-line p-6 text-center text-ink-700">{done ? t.noMatch : t.allDone}</p>;
  return (
    <ul className="flex flex-col gap-2">
      {rows.map((x) => (
        <li key={x.id}>
          <Link
            href={x.href}
            className={cn(
              "group flex items-center gap-3 rounded-[var(--radius-card)] border border-line bg-surface px-4 py-3 transition-colors hover:border-ink-700",
              done && "opacity-75",
            )}
          >
            {done ? <CircleCheck aria-hidden="true" className="size-5 shrink-0 text-[var(--accent-teal)]" /> : <Circle aria-hidden="true" className="size-5 shrink-0 text-ink-500" />}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className={cn("font-medium text-ink-900", done && "line-through")}>{x.title}</span>
              <span className="text-sm text-ink-700">{x.why}</span>
            </span>
            {!done && <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-ink-500 transition-transform group-hover:translate-x-0.5" />}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Empty({ text, href, cta }: { text: string; href: string; cta: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[var(--radius-card)] border border-dashed border-line p-8 text-center">
      <p className="text-ink-700">{text}</p>
      <Button asChild size="md">
        <Link href={href}>{cta}</Link>
      </Button>
    </div>
  );
}
