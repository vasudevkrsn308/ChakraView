"use client";

import { useState } from "react";
import { useLang } from "@/components/i18n/lang-context";
import { ErrorState, Skeleton } from "@/components/ui/states";
import { workspaceFor } from "@/content/workspace";
import { cn } from "@/lib/cn";
import { useWorkspaceData } from "./data";
import { ChecksList, ReportsList, TaskList } from "./lists";

type Tab = "todo" | "done" | "checks" | "reports";

/** My workspace: to-dos, done, checks and saved reports, with tabs (owner brief 2026-12-06). */
export function Workspace() {
  const t = workspaceFor(useLang()).ws;
  const { scans, reports, setReports, tasks, failed } = useWorkspaceData();
  const [tab, setTab] = useState<Tab>("todo");
  const open = tasks?.filter((x) => !x.done).length ?? 0;
  const done = tasks?.filter((x) => x.done).length ?? 0;
  const counts: Record<Tab, number | null> = { todo: tasks ? open : null, done: tasks ? done : null, checks: scans?.length ?? null, reports: reports?.length ?? null };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 tabIndex={-1} className="text-3xl font-medium text-ink-900 outline-none">{t.title}</h1>
        <p className="text-ink-700">{t.subtitle}</p>
      </div>

      {tasks && (
        <div className="flex flex-col gap-2 rounded-[var(--radius-card)] border border-line bg-surface p-5">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-medium text-ink-900">{t.open(open)}</span>
            <span className="text-ink-500">{t.doneCount(done)}</span>
          </div>
          <div role="progressbar" aria-valuemin={0} aria-valuemax={open + done} aria-valuenow={done} aria-label={t.doneCount(done)} className="h-2 overflow-hidden rounded-full bg-paper-sunken">
            <div className="h-full rounded-full bg-[var(--accent-teal)] transition-[width] duration-500" style={{ width: `${(done / Math.max(1, open + done)) * 100}%` }} />
          </div>
        </div>
      )}

      <div role="tablist" aria-label={t.title} className="flex flex-wrap gap-1 border-b border-line">
        {(["todo", "done", "checks", "reports"] as const).map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            id={`ws-tab-${k}`}
            aria-selected={tab === k}
            aria-controls={`ws-panel-${k}`}
            onClick={() => setTab(k)}
            className={cn(
              "-mb-px inline-flex h-11 items-center gap-2 border-b-2 px-3 text-sm font-medium transition-colors",
              tab === k ? "border-ink-900 text-ink-900" : "border-transparent text-ink-500 hover:text-ink-900",
            )}
          >
            {t.tabs[k]}
            {counts[k] !== null && <span className="rounded-full bg-paper-sunken px-1.5 text-xs tabular-nums text-ink-700">{counts[k]}</span>}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`ws-panel-${tab}`} aria-labelledby={`ws-tab-${tab}`}>
        {failed ? (
          <ErrorState body={t.noMatch} />
        ) : !scans || !reports || !tasks ? (
          <Skeleton className="h-64" />
        ) : tab === "todo" ? (
          <TaskList tasks={tasks} done={false} />
        ) : tab === "done" ? (
          <TaskList tasks={tasks} done />
        ) : tab === "checks" ? (
          <ChecksList scans={scans} />
        ) : (
          <ReportsList reports={reports} onChange={setReports} />
        )}
      </div>
    </div>
  );
}

/** The saved reports page on its own (workspace "projects"). */
export function SavedReports() {
  const lang = useLang();
  const t = workspaceFor(lang).ws;
  const { reports, setReports, failed } = useWorkspaceData();
  return (
    <div className="flex flex-col gap-6">
      <h1 tabIndex={-1} className="text-3xl font-medium text-ink-900 outline-none">{t.tabs.reports}</h1>
      {failed ? <ErrorState body={t.noMatch} /> : !reports ? <Skeleton className="h-64" /> : <ReportsList reports={reports} onChange={setReports} />}
    </div>
  );
}
