import type { Stage } from "@/components/report/spiral-progress";
import type { Assessment } from "@/lib/api/assessment";

export const PENDING_STAGES: Stage[] = [
  { key: "format", label: "Format & structure", status: "running" },
  { key: "reputation", label: "Reputation lists", status: "running" },
  { key: "patterns", label: "Scam patterns", status: "running" },
  { key: "ai", label: "AI interpretation", status: "running" },
];

/** The real outcome of each layer, read from the assessment (no simulated progress). */
export function stagesFrom(a: Assessment): Stage[] {
  const reputation = a.providers.filter((p) => p.name !== "ChakraView AI");
  const answered = reputation.filter((p) => ["match", "no_match", "skipped_cached"].includes(p.status));
  const ai = a.providers.find((p) => p.name === "ChakraView AI");
  return [
    { key: "format", label: "Format & structure", status: "done" },
    reputation.length === 0
      ? { key: "reputation", label: "Reputation lists", status: "done", note: "No links to look up" }
      : answered.length > 0
        ? { key: "reputation", label: "Reputation lists", status: "done", note: `${answered.length} of ${reputation.length} sources answered` }
        : { key: "reputation", label: "Reputation lists", status: "unavailable", note: "Not set up yet" },
    { key: "patterns", label: "Scam patterns", status: "done", note: `${a.indicators.filter((i) => i.severity !== "info").length} warning signs` },
    !ai || ai.status === "not_configured" || ai.status === "error" || ai.status === "timeout"
      ? { key: "ai", label: "AI interpretation", status: "unavailable", note: "Not set up yet" }
      : { key: "ai", label: "AI interpretation", status: "done" },
  ];
}
