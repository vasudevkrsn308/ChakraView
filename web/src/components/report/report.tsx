"use client";

import { useDict } from "@/components/i18n/use-dict";
import { useFormatTime } from "@/components/i18n/use-format-time";
import type { Assessment } from "@/lib/api/assessment";
import { EvidenceList } from "./evidence-list";
import { LimitationsNote } from "./limitations-note";
import { ProviderStrip } from "./provider-strip";
import { RecommendationPanel } from "./recommendation-panel";
import { RiskBanner } from "./risk-banner";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-lg font-medium text-ink-900">{title}</h3>
      {children}
    </section>
  );
}

/** Report layout, top to bottom (DESIGN.md §12 Report). */
export function Report({ assessment: a }: { assessment: Assessment }) {
  const t = useDict().report;
  const formatTime = useFormatTime();
  const warnings = a.indicators.filter((i) => i.severity !== "info");
  return (
    <article className="flex max-w-[var(--reading-max)] flex-col gap-8" aria-label={t.label}>
      <RiskBanner
        classification={a.classification}
        summary={a.summary}
        confidence={a.confidence}
        demo={a.demo}
      />

      <Section title={t.whatChecked}>
        <p className="font-mono text-sm break-all text-ink-700">{a.subject.display}</p>
        <ProviderStrip providers={a.providers} />
      </Section>

      {warnings.length > 0 && (
        <Section title={t.warningSigns}>
          <ul className="flex flex-col gap-3">
            {warnings.map((w) => (
              <li key={w.code} className="flex flex-col gap-0.5">
                <span className="font-medium text-ink-900">{w.title}</span>
                <span className="text-ink-700">{w.explanation}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title={t.evidence}>
        <EvidenceList items={a.evidence} />
      </Section>

      <Section title={t.whatToDo}>
        <RecommendationPanel items={a.recommendations} />
      </Section>

      <LimitationsNote items={a.limitations} />

      <p className="text-sm text-ink-500">
        {t.checkedAt} <time dateTime={a.analyzed_at}>{formatTime(a.analyzed_at)}</time> · {t.engine} {a.engine_version}
      </p>
    </article>
  );
}
