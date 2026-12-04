"use client";

import { CircleCheck } from "lucide-react";
import { useProgress } from "./progress";

export function ProgressBadge({ slug }: { slug: string }) {
  const p = useProgress()[slug];
  if (!p?.completed) return null;
  return (
    <span className="inline-flex items-center gap-1 text-sm font-medium text-risk-none">
      <CircleCheck aria-hidden="true" className="size-4" /> Done · {p.score}/{p.total}
    </span>
  );
}

export function ProgressSummary({ total }: { total: number }) {
  const done = Object.values(useProgress()).filter((p) => p.completed).length;
  return (
    <p className="text-sm text-ink-500">
      {done === 0 ? "Progress is saved on this device." : `You've completed ${Math.min(done, total)} of ${total} lessons on this device.`}
    </p>
  );
}
