"use client";

import { useDict } from "@/components/i18n/use-dict";
import { ArrowRight } from "lucide-react";
import Link from "@/components/i18n/link";
import type { Recommendation } from "@/lib/api/assessment";
import { cn } from "@/lib/cn";

/** Ordered next steps; the first is emphasised (DESIGN.md §8). */
export function RecommendationPanel({ items }: { items: Recommendation[] }) {
  const t = useDict().report;
  const sorted = [...items].sort((a, b) => a.priority - b.priority);
  return (
    <ol className="flex flex-col gap-2">
      {sorted.map((r, i) => (
        <li
          key={`${r.priority}-${i}`}
          className={cn(
            "flex gap-3 rounded-[var(--radius-card)] border p-4",
            i === 0 ? "border-ink-700 bg-surface" : "border-line bg-surface",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex size-6 shrink-0 items-center justify-center rounded-full text-sm font-medium tabular-nums",
              i === 0 ? "bg-ink-900 text-[var(--surface)]" : "bg-paper-sunken text-ink-700",
            )}
          >
            {i + 1}
          </span>
          <div className="flex flex-col gap-1">
            <p className={cn("text-ink-900", i === 0 && "font-medium")}>{r.text}</p>
            {r.link && (
              <Link href={r.link} className="inline-flex w-fit items-center gap-1 text-sm font-medium text-brand underline-offset-2 hover:underline">
                {t.showMeHow} <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
