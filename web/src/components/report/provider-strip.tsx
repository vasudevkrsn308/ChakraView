"use client";

import { useDict } from "@/components/i18n/use-dict";
import type { ProviderResult, ProviderStatus } from "@/lib/api/assessment";
import { cn } from "@/lib/cn";

const STATUS: Record<ProviderStatus, { className: string }> = {
  match: { className: "border-risk-critical text-risk-critical" },
  no_match: { className: "border-line text-ink-700" },
  error: { className: "border-dashed border-ink-500 text-ink-700" },
  timeout: { className: "border-dashed border-ink-500 text-ink-700" },
  not_configured: { className: "border-dashed border-line-strong text-ink-500" },
  skipped_cached: { className: "border-line text-ink-700" },
};

/** One chip per source we asked, with its honest status (DESIGN.md §8). */
export function ProviderStrip({ providers }: { providers: ProviderResult[] }) {
  const t = useDict().report;
  return (
    <ul className="flex flex-wrap gap-2" aria-label={t.sourcesChecked}>
      {providers.map((p) => {
        const s = STATUS[p.status];
        return (
          <li
            key={p.name}
            className={cn("inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm", s.className)}
          >
            <span className="font-medium text-ink-900">{p.name}</span>
            <span aria-hidden="true">·</span>
            <span>{t.providerStatus[p.status]}</span>
          </li>
        );
      })}
    </ul>
  );
}
