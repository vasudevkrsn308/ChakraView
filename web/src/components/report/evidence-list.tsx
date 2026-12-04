import { Sparkles } from "lucide-react";
import type { Evidence } from "@/lib/api/assessment";
import { cn } from "@/lib/cn";
import { formatTime, SOURCE_LABEL } from "./risk-meta";

/** Annotated case-file rows: source type in the margin, finding, mono detail (DESIGN.md §1, §8). */
export function EvidenceList({ items }: { items: Evidence[] }) {
  if (items.length === 0) {
    return <p className="text-ink-500">No specific evidence was recorded for this check.</p>;
  }
  return (
    <ul className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-surface">
      {items.map((e, i) => {
        const ai = e.source_type === "ai_inference";
        return (
          <li
            key={`${e.source_name}-${i}`}
            className="report-row grid gap-1.5 p-4 sm:grid-cols-[9.5rem_1fr] sm:gap-4"
            style={{ ["--row-i" as string]: Math.min(i, 7) }}
          >
            <div className="flex flex-row items-center gap-2 sm:flex-col sm:items-start sm:gap-1">
              <span
                className={cn(
                  "inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold",
                  ai ? "border border-dashed border-ink-500 text-ink-700" : "bg-paper-sunken text-ink-700",
                )}
              >
                {ai && <Sparkles aria-hidden="true" className="size-3" />}
                {SOURCE_LABEL[e.source_type]}
              </span>
              <span className="text-xs text-ink-500">{e.source_name}</span>
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-ink-900">{e.finding}</p>
              {e.detail && (
                <p className="font-mono text-sm break-all text-ink-700">{e.detail}</p>
              )}
              <p className="text-xs text-ink-500">
                {ai && <span className="font-medium">Interpretation, not verified · </span>}
                <time dateTime={e.observed_at}>{formatTime(e.observed_at)}</time>
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
