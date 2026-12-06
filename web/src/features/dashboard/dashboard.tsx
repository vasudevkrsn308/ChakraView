"use client";

import { StackRipple } from "./stack-ripple";
import { ArrowRight, BookOpenCheck, CircleCheck, Circle, FileText, Search } from "lucide-react";
import Link from "@/components/i18n/link";
import { RiskBadge } from "@/components/report/risk-badge";
import { useDict } from "@/components/i18n/use-dict";
import { useFormatTime } from "@/components/i18n/use-format-time";
import { EmptyState, Skeleton } from "@/components/ui/states";
import { listReports, overview as overview_, useDeviceStore, type Report } from "@/lib/device-store";
import { subjectText } from "@/lib/subject-text";
import { useProgress } from "@/features/learn/progress";

/** Lessons in the academy (same 4 in every language). */
const LESSON_TOTAL = 4;
import { cn } from "@/lib/cn";
import { CommandCenter } from "./command-center";

export function Dashboard() {
  const dict = useDict();
  const t = dict.dashboard;
  const formatTime = useFormatTime();
  const kind = (k: string) => (t.kinds as Record<string, string>)[k] ?? t.check;
  const overview = useDeviceStore(() => overview_(), null);
  const reports = useDeviceStore(listReports, null as Report[] | null);
  const progress = useProgress();
  const lessonsDone = Object.values(progress).filter((p) => p.completed).length;

  const heading = (
    <div className="flex flex-col gap-1">
      <h1 tabIndex={-1} className="text-3xl font-medium text-ink-900 outline-none">
        {t.title}
      </h1>
    </div>
  );

  if (!overview || !reports) {
    return (
      <div className="flex flex-col gap-8">
        {heading}
        <div className="grid gap-4 sm:grid-cols-3" role="status" aria-label={t.loading}>
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      </div>
    );
  }

  const checked = overview.recent_scans.length > 0;
  const steps = [
    { done: checked, label: t.stepCheck, href: "/check" },
    { done: overview.saved_reports > 0, label: t.stepSave, href: "/check" },
    { done: lessonsDone > 0, label: t.stepLesson, href: "/learn" },
  ];
  const allDone = steps.every((s) => s.done);
  const total30 = Object.values(overview.scans_30d).reduce((a, b) => a + (b ?? 0), 0);
  const risky30 = (overview.scans_30d.critical ?? 0) + (overview.scans_30d.high ?? 0);

  return (
    <div className="flex flex-col gap-8">
      {heading}

      {!allDone && (
        <section aria-labelledby="start-h" className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-6">
          <h2 id="start-h" className="text-lg font-medium text-ink-900">
            {t.getStarted}
          </h2>
          <ul className="flex flex-col gap-2">
            {steps.map((s) => (
              <li key={s.label}>
                <Link href={s.href} className="flex items-center gap-3 rounded-[var(--radius-control)] py-1.5 text-ink-900 hover:underline">
                  {s.done ? (
                    <CircleCheck aria-hidden="true" className="size-5 shrink-0 text-risk-none" />
                  ) : (
                    <Circle aria-hidden="true" className="size-5 shrink-0 text-ink-500" />
                  )}
                  <span className={cn(s.done && "text-ink-500 line-through")}>{s.label}</span>
                  <span className="sr-only">{s.done ? t.done : t.todo}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon={Search} label={t.checks30} value={total30} note={risky30 ? t.risky(risky30) : undefined} />
        <Stat icon={FileText} label={t.savedReports} value={overview.saved_reports} />
        <Stat icon={BookOpenCheck} label={t.lessonsDone} value={t.ofTotal(lessonsDone, LESSON_TOTAL)} />
      </div>

      <StackRipple />
      <CommandCenter />

      <Link
        href="/complaint"
        className="flex items-center justify-between gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5 hover:border-ink-700"
      >
        <span className="flex flex-col">
          <span className="font-medium text-ink-900">{t.wrong}</span>
          <span className="text-ink-700">{t.wrongBody}</span>
        </span>
        <ArrowRight aria-hidden="true" className="size-5 shrink-0 text-ink-500" />
      </Link>

      <section aria-labelledby="recent-h" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="recent-h" className="text-xl font-medium text-ink-900">
            {t.recent}
          </h2>
          <Link href="/check" className="inline-flex items-center gap-1 text-sm font-medium text-brand">
            {t.newCheck} <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
        {overview.recent_scans.length === 0 ? (
          <EmptyState
            title={t.noChecks}
            body={t.noChecksBody}
            action={<Link href="/check" className="font-medium text-brand underline underline-offset-2">{t.checkNow}</Link>}
          />
        ) : (
          <ul className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-surface">
            {overview.recent_scans.map((s) => (
              <li key={s.id} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="flex flex-col">
                  <span className="font-medium text-ink-900">
                    {kind(s.input_kind)} · {subjectText(s, dict)}
                  </span>
                  <time dateTime={s.created_at} className="text-sm text-ink-500">
                    {formatTime(s.created_at)}
                  </time>
                </span>
                <RiskBadge classification={s.classification} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="saved-h" className="flex flex-col gap-3">
        <h2 id="saved-h" className="text-xl font-medium text-ink-900">
          {t.savedReports}
        </h2>
        {reports.length === 0 ? (
          <EmptyState title={t.noReports} body={t.noReportsBody} />
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {reports.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/dashboard/report?id=${r.id}`}
                  className="flex h-full flex-col gap-2 rounded-[var(--radius-card)] border border-line bg-surface p-5 hover:border-ink-700"
                >
                  <RiskBadge classification={r.classification} />
                  <span className="font-medium break-words text-ink-900">{r.title}</span>
                  <span className="text-sm text-ink-500">
                    {kind(r.input_kind)} · {t.saved(formatTime(r.created_at))}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ icon: Icon, label, value, note }: { icon: typeof Search; label: string; value: number | string; note?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-[var(--radius-card)] border border-line bg-surface p-5">
      <Icon aria-hidden="true" className="size-5 text-brand" />
      <span className="text-3xl font-medium text-ink-900 tabular-nums">{value}</span>
      <span className="text-sm text-ink-700">{label}</span>
      {note && <span className="text-sm font-medium text-risk-high">{note}</span>}
    </div>
  );
}
