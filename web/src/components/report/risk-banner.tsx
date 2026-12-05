"use client";

import { useDict } from "@/components/i18n/use-dict";
import type { Assessment } from "@/lib/api/assessment";
import { cn } from "@/lib/cn";
import { RISK } from "./risk-meta";

/** Top of every report: icon, class label, one-sentence summary, confidence chip (DESIGN.md §8). */
export function RiskBanner({
  classification,
  summary,
  confidence,
  demo,
}: Pick<Assessment, "classification" | "summary" | "confidence" | "demo">) {
  const t = useDict().report;
  const meta = RISK[classification];
  const Icon = meta.icon;
  const outlined = classification === "no_known_threat" || classification === "unable_to_verify";
  return (
    <section
      aria-label={t.risk[classification]}
      className={cn(
        "risk-banner relative flex gap-4 overflow-hidden rounded-[var(--radius-card)] border bg-surface p-5 pl-7 sm:p-6 sm:pl-8",
        classification === "critical" && "risk-banner--critical",
      )}
      style={{ borderColor: outlined ? meta.color : "var(--line)" }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-2"
        style={{ background: meta.band, borderRight: outlined ? "none" : undefined }}
      />
      <Icon aria-hidden="true" className="mt-0.5 size-7 shrink-0" style={{ color: meta.color }} strokeWidth={1.75} />
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h2 className="text-xl font-medium sm:text-2xl" style={{ color: meta.color }}>
            {t.risk[classification]}
          </h2>
          <span className="rounded-full border border-line px-2.5 py-0.5 text-xs font-medium text-ink-700">
            {t.confidence[confidence.level]}
          </span>
          {demo && (
            <span className="rounded-full bg-indigo px-2.5 py-0.5 text-xs font-medium text-[var(--on-indigo)]">
              {t.demo}
            </span>
          )}
        </div>
        <p className="text-ink-900">{summary}</p>
        {confidence.reasons.length > 0 && (
          <p className="text-sm text-ink-500">{confidence.reasons.join(" ")}</p>
        )}
      </div>
    </section>
  );
}
