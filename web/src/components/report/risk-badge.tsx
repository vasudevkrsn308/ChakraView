"use client";

import { useDict } from "@/components/i18n/use-dict";
import type { Classification } from "@/lib/api/assessment";
import { RISK } from "./risk-meta";

/** Compact risk label for lists: icon + text + colour (never colour alone). */
export function RiskBadge({ classification }: { classification: Classification }) {
  const meta = RISK[classification];
  const label = useDict().report.risk[classification];
  const Icon = meta.icon;
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium" style={{ color: meta.color }}>
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      {label}
    </span>
  );
}
