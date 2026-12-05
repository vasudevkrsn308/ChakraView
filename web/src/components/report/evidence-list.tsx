"use client";

import { useDict } from "@/components/i18n/use-dict";
import { useFormatTime } from "@/components/i18n/use-format-time";
import type { Evidence } from "@/lib/api/assessment";

/** Annotated case-file rows: source type in the margin, finding, mono detail (DESIGN.md §1, §8). */
export function EvidenceList({ items }: { items: Evidence[] }) {
  const t = useDict().report;
  const formatTime = useFormatTime();
  if (items.length === 0) {
    return <p className="text-ink-500">{t.noEvidence}</p>;
  }
  return (
    <ul className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-surface">
      {items.map((e, i) => {
        return (
          <li
            key={`${e.source_name}-${i}`}
            className="report-row grid gap-1.5 p-4 sm:grid-cols-[9.5rem_1fr] sm:gap-4"
            style={{ ["--row-i" as string]: Math.min(i, 7) }}
          >
            <div className="flex flex-row items-center gap-2 sm:flex-col sm:items-start sm:gap-1">
              <span className="inline-flex w-fit items-center gap-1 rounded-full bg-paper-sunken px-2 py-0.5 text-xs font-medium text-ink-700">
                {t.source[e.source_type]}
              </span>
              <span className="text-xs text-ink-500">{e.source_name}</span>
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-ink-900">{e.finding}</p>
              {e.detail && (
                <p className="font-mono text-sm break-all text-ink-700">{e.detail}</p>
              )}
              <p className="text-xs text-ink-500">
                <time dateTime={e.observed_at}>{formatTime(e.observed_at)}</time>
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
