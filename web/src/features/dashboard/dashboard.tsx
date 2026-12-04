"use client";

import { ArrowRight, BookOpenCheck, CircleCheck, Circle, FileText, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { RiskBadge } from "@/components/report/risk-badge";
import { formatTime } from "@/components/report/risk-meta";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/states";
import type { Classification } from "@/lib/api/assessment";
import { ApiError, apiGet } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { useAuth } from "@/features/auth/session";

type Overview = {
  email: string;
  member_since: string;
  scans_30d: Partial<Record<Classification, number>>;
  recent_scans: { id: string; subject_label: string; classification: Classification; input_kind: string; created_at: string }[];
  saved_reports: number;
  lessons_completed: number;
  lessons_total: number;
};
type ReportSummary = { id: string; scan_id: string; title: string; classification: Classification; input_kind: string; created_at: string };

const KIND: Record<string, string> = { url: "Link", qr: "QR code", message: "Message", call: "Phone call", screenshot: "Screenshot" };

export function Dashboard() {
  const auth = useAuth();
  const [overview, setOverview] = useState<Overview | null>(null);
  const [reports, setReports] = useState<ReportSummary[] | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  useEffect(() => {
    const ac = new AbortController();
    Promise.all([apiGet<Overview>("/me/overview", ac.signal), apiGet<ReportSummary[]>("/reports", ac.signal)])
      .then(([o, r]) => {
        setOverview(o);
        setReports(r);
      })
      .catch((e: unknown) => {
        if (!(e instanceof DOMException)) setError(e instanceof ApiError ? e : new ApiError("INTERNAL", "Couldn't load your dashboard.", 0));
      });
    return () => ac.abort();
  }, []);

  const heading = (
    <div className="flex flex-col gap-1">
      <h1 tabIndex={-1} className="text-3xl font-semibold text-ink-900 outline-none">
        Your safety dashboard
      </h1>
      <p className="text-ink-700">
        Signed in as {auth.user?.email ?? overview?.email} ·{" "}
        <Link href="/settings" className="font-medium text-brand underline underline-offset-2">
          Account &amp; security
        </Link>
      </p>
    </div>
  );

  if (error) {
    return (
      <div className="flex flex-col gap-8">
        {heading}
        <ErrorState title="We couldn't load your dashboard" body={error.message} requestId={error.requestId} />
      </div>
    );
  }
  if (!overview || !reports) {
    return (
      <div className="flex flex-col gap-8">
        {heading}
        <div className="grid gap-4 sm:grid-cols-3" role="status" aria-label="Loading your dashboard">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      </div>
    );
  }

  const checked = overview.recent_scans.length > 0;
  const steps = [
    { done: checked, label: "Check a suspicious link, message or call", href: "/check" },
    { done: overview.saved_reports > 0, label: "Save a result to your reports", href: "/check" },
    { done: overview.lessons_completed > 0, label: "Finish a 5-minute lesson", href: "/learn" },
  ];
  const allDone = steps.every((s) => s.done);
  const total30 = Object.values(overview.scans_30d).reduce((a, b) => a + (b ?? 0), 0);
  const risky30 = (overview.scans_30d.critical ?? 0) + (overview.scans_30d.high ?? 0);

  return (
    <div className="flex flex-col gap-8">
      {heading}

      {!allDone && (
        <section aria-labelledby="start-h" className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-6">
          <h2 id="start-h" className="text-lg font-semibold text-ink-900">
            Get started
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
                  <span className="sr-only">{s.done ? "(done)" : "(to do)"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon={Search} label="Checks in the last 30 days" value={total30} note={risky30 ? `${risky30} high or critical risk` : undefined} />
        <Stat icon={FileText} label="Saved reports" value={overview.saved_reports} />
        <Stat icon={BookOpenCheck} label="Lessons completed" value={`${overview.lessons_completed} of ${overview.lessons_total}`} />
      </div>

      <Link
        href="/complaint"
        className="flex items-center justify-between gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5 hover:border-ink-700"
      >
        <span className="flex flex-col">
          <span className="font-semibold text-ink-900">Something went wrong?</span>
          <span className="text-ink-700">Prepare a cybercrime complaint for 1930 and cybercrime.gov.in.</span>
        </span>
        <ArrowRight aria-hidden="true" className="size-5 shrink-0 text-ink-500" />
      </Link>

      <section aria-labelledby="recent-h" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="recent-h" className="text-xl font-semibold text-ink-900">
            Recent checks
          </h2>
          <Link href="/check" className="inline-flex items-center gap-1 text-sm font-medium text-brand">
            New check <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
        {overview.recent_scans.length === 0 ? (
          <EmptyState
            title="No checks yet"
            body="Checks you run while signed in appear here. We keep the result and a short label, never the message itself."
            action={<Link href="/check" className="font-medium text-brand underline underline-offset-2">Check something now</Link>}
          />
        ) : (
          <ul className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-surface">
            {overview.recent_scans.map((s) => (
              <li key={s.id} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="flex flex-col">
                  <span className="font-medium text-ink-900">
                    {KIND[s.input_kind] ?? "Check"} · {s.subject_label}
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
        <h2 id="saved-h" className="text-xl font-semibold text-ink-900">
          Saved reports
        </h2>
        {reports.length === 0 ? (
          <EmptyState title="No saved reports yet" body="After a check, choose “Save to my reports” to keep the full result and evidence here." />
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
                    {KIND[r.input_kind] ?? "Check"} · saved {formatTime(r.created_at)}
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
      <span className="text-3xl font-semibold text-ink-900 tabular-nums">{value}</span>
      <span className="text-sm text-ink-700">{label}</span>
      {note && <span className="text-sm font-medium text-risk-high">{note}</span>}
    </div>
  );
}
