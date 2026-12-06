"use client";

import { ArrowRight } from "lucide-react";
import Link from "@/components/i18n/link";
import { useLang } from "@/components/i18n/lang-context";
import { useDict } from "@/components/i18n/use-dict";
import { useFormatTime } from "@/components/i18n/use-format-time";
import { RiskBadge } from "@/components/report/risk-badge";
import { Skeleton } from "@/components/ui/states";
import { checkPagesFor, KIND_TO_INPUT, type CheckKind } from "@/content/check-pages";
import { listScans, useDeviceStore, type Scan } from "@/lib/device-store";
import { subjectText } from "@/lib/subject-text";

/** The last five checks of this type on this device. */
export function RecentOfKind({ kind }: { kind: CheckKind }) {
  const t = checkPagesFor(useLang());
  const dict = useDict();
  const formatTime = useFormatTime();
  const rows = useDeviceStore(() => listScans().filter((s) => s.input_kind === KIND_TO_INPUT[kind]).slice(0, 5), null as Scan[] | null);

  return (
    <section aria-labelledby="recent-kind-h" className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5">
      <h2 id="recent-kind-h" className="font-medium text-ink-900">{t.recent}</h2>
      {rows === null ? (
        <Skeleton className="h-24" />
      ) : rows.length === 0 ? (
        <p className="text-sm text-ink-700">{t.recentEmpty}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {rows.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 py-2.5">
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium text-ink-900">{subjectText(s, dict)}</span>
                <time dateTime={s.created_at} className="text-xs text-ink-500">{formatTime(s.created_at)}</time>
              </span>
              <RiskBadge classification={s.classification} />
            </li>
          ))}
        </ul>
      )}
      <Link href="/dashboard/history" className="inline-flex items-center gap-1 self-start text-sm font-medium text-brand">
        {t.seeAll} <ArrowRight aria-hidden="true" className="size-3.5" />
      </Link>
    </section>
  );
}
