"use client";

import { useDict } from "@/components/i18n/use-dict";
import { CircleCheck } from "lucide-react";
import { useProgress } from "./progress";

export function ProgressBadge({ slug }: { slug: string }) {
  const p = useProgress()[slug];
  const t = useDict().learn;
  if (!p?.completed) return null;
  return (
    <span className="inline-flex items-center gap-1 text-sm font-medium text-risk-none">
      <CircleCheck aria-hidden="true" className="size-4" /> {t.done} · {p.score}/{p.total}
    </span>
  );
}

export function ProgressSummary({ total }: { total: number }) {
  const done = Object.values(useProgress()).filter((p) => p.completed).length;
  const t = useDict().learn;
  return (
    <p className="text-sm text-ink-500">
      {done === 0 ? t.progressSaved : t.completedOf(Math.min(done, total), total)}
    </p>
  );
}
