"use client";

import { useDict } from "@/components/i18n/use-dict";
import { Copy, TriangleAlert } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Mark } from "@/components/brand/logo";
import { cn } from "@/lib/cn";

/** Empty state: the mark + one sentence + one primary action. Never fake data (DESIGN.md §8). */
export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[var(--radius-card)] border border-dashed border-line-strong px-6 py-10 text-center">
      <span className="opacity-30">
        <Mark height={48} />
      </span>
      <h3 className="text-lg font-medium text-ink-900">{title}</h3>
      <p className="max-w-md text-ink-700">{body}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/** Error state: what happened, what to try, and a copyable request id. */
export function ErrorState({
  title,
  body,
  requestId,
  action,
}: {
  title?: string;
  body: string;
  requestId?: string;
  action?: ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  const t = useDict().api;
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5"
    >
      <div className="flex items-start gap-3">
        <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-risk-high" />
        <div className="flex flex-col gap-1">
          <h3 className="font-medium text-ink-900">{title ?? t.genericTitle}</h3>
          <p className="text-ink-700">{body}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 pl-8">
        {action}
        {requestId && (
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(requestId).then(
                () => setCopied(true),
                () => setCopied(false),
              );
            }}
            className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2 py-1 font-mono text-xs text-ink-500 hover:bg-paper-sunken"
          >
            <Copy aria-hidden="true" className="size-3.5" />
            {copied ? t.copied : t.reference(requestId)}
          </button>
        )}
      </div>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("skeleton-shimmer relative block overflow-hidden rounded-[var(--radius-control)] bg-paper-sunken", className)}
    />
  );
}
