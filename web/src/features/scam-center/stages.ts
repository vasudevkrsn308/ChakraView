import type { Stage } from "@/components/report/spiral-progress";
import type { Assessment } from "@/lib/api/assessment";

export const PENDING_STAGES: Stage[] = [
  { key: "format", label: "Format & structure", status: "running" },
  { key: "reputation", label: "Reputation lists", status: "running" },
  { key: "patterns", label: "Scam patterns", status: "running" },
];

/** The real outcome of each layer, read from the assessment (no simulated progress). */
export function stagesFrom(a: Assessment): Stage[] {
  const reputation = a.providers;
  const answered = reputation.filter((p) => ["match", "no_match", "skipped_cached"].includes(p.status));
  return [
    { key: "format", label: "Format & structure", status: "done" },
    reputation.length === 0
      ? { key: "reputation", label: "Reputation lists", status: "done", note: "No links to look up" }
      : answered.length > 0
        ? { key: "reputation", label: "Reputation lists", status: "done", note: `${answered.length} of ${reputation.length} sources answered` }
        : { key: "reputation", label: "Reputation lists", status: "unavailable", note: "Couldn't be checked right now" },
    { key: "patterns", label: "Scam patterns", status: "done", note: `${a.indicators.filter((i) => i.severity !== "info").length} warning signs` },
  ];
}
