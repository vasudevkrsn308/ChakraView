"use client";

import { useDict } from "@/components/i18n/use-dict";
import { CircleHelp } from "lucide-react";

/** Always present on reports: what we could not verify (DESIGN.md §8, PRD §9). */
export function LimitationsNote({ items }: { items: string[] }) {
  const t = useDict().report;
  return (
    <details open className="group rounded-[var(--radius-card)] border border-line bg-paper-sunken p-4">
      <summary className="flex cursor-pointer list-none items-center gap-2 font-medium text-ink-900">
        <CircleHelp aria-hidden="true" className="size-4.5 text-ink-500" />
        {t.couldntVerify}
      </summary>
      <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-6 text-ink-700">
        {items.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </details>
  );
}
