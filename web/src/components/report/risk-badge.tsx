import type { Classification } from "@/lib/api/assessment";
import { RISK } from "./risk-meta";

/** Compact risk label for lists: icon + text + colour (never colour alone). */
export function RiskBadge({ classification }: { classification: Classification }) {
  const meta = RISK[classification];
  const Icon = meta.icon;
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: meta.color }}>
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      {meta.label}
    </span>
  );
}
