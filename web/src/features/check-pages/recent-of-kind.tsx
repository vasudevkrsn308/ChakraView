"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import Link from "@/components/i18n/link";
import { useLang } from "@/components/i18n/lang-context";
import { useFormatTime } from "@/components/i18n/use-format-time";
import { RiskBadge } from "@/components/report/risk-badge";
import { Skeleton } from "@/components/ui/states";
import { checkPagesFor, KIND_TO_INPUT, type CheckKind } from "@/content/check-pages";
import { useAuth } from "@/features/auth/session";
import type { Classification } from "@/lib/api/assessment";
import { apiGet } from "@/lib/api/client";

type Scan = { id: string; input_kind: string; classification: Classification; subject_label: string; created_at: string; report_id: string | null };

/** The signed-in user's last five checks of this type (from GET /scans). */
export function RecentOfKind({ kind }: { kind: CheckKind }) {
  const t = checkPagesFor(useLang());
  const auth = useAuth();
  const formatTime = useFormatTime();
  const [rows, setRows] = useState<Scan[] | null>(null);

  useEffect(() => {
    if (auth.status !== "signed_in") return;
    const ac = new AbortController();
    apiGet<Scan[]>("/scans?limit=100", ac.signal)
      .then((all) => setRows(all.filter((s) => s.input_kind === KIND_TO_INPUT[kind]).slice(0, 5)))
      .catch(() => setRows([]));
    return () => ac.abort();
  }, [auth.status, kind]);

  return (
    <section aria-labelledby="recent-kind-h" className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5">
      <h2 id="recent-kind-h" className="font-medium text-ink-900">{t.recent}</h2>
      {auth.status === "signed_out" ? (
        <p className="text-sm text-ink-700">
          <Link href={`/login?next=${encodeURIComponent(`/check/${kind}`)}`} className="font-medium text-brand underline underline-offset-2">{t.recentSignedOut}</Link>
        </p>
      ) : auth.status === "loading" || rows === null ? (
        <Skeleton className="h-24" />
      ) : rows.length === 0 ? (
        <p className="text-sm text-ink-700">{t.recentEmpty}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {rows.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 py-2.5">
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium text-ink-900">{s.subject_label}</span>
                <time dateTime={s.created_at} className="text-xs text-ink-500">{formatTime(s.created_at)}</time>
              </span>
              <RiskBadge classification={s.classification} />
            </li>
          ))}
        </ul>
      )}
      {auth.status === "signed_in" && (
        <Link href="/dashboard/history" className="inline-flex items-center gap-1 self-start text-sm font-medium text-brand">
          {t.seeAll} <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      )}
    </section>
  );
}
