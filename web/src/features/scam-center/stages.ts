import type { Stage } from "@/components/report/spiral-progress";
import type { Dict } from "@/i18n/dict";
import type { Assessment } from "@/lib/api/assessment";

export function pendingStages(t: Dict): Stage[] {
  return [
    { key: "format", label: t.stages.format, status: "running" },
    { key: "reputation", label: t.stages.reputation, status: "running" },
    { key: "patterns", label: t.stages.patterns, status: "running" },
  ];
}

/** The real outcome of each layer, read from the assessment (no simulated progress). */
export function stagesFrom(a: Assessment, t: Dict): Stage[] {
  const s = t.stages;
  const reputation = a.providers;
  const answered = reputation.filter((p) => ["match", "no_match", "skipped_cached"].includes(p.status));
  return [
    { key: "format", label: s.format, status: "done" },
    reputation.length === 0
      ? { key: "reputation", label: s.reputation, status: "done", note: s.noLinks }
      : answered.length > 0
        ? { key: "reputation", label: s.reputation, status: "done", note: s.answered(answered.length, reputation.length) }
        : { key: "reputation", label: s.reputation, status: "unavailable", note: s.unavailable },
    { key: "patterns", label: s.patterns, status: "done", note: s.warningSigns(a.indicators.filter((i) => i.severity !== "info").length) },
  ];
}
