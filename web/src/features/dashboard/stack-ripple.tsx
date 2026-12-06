"use client";

import { ChevronDown, Link2, MessageSquareText, Phone, QrCode, type LucideIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import Link from "@/components/i18n/link";
import { useLang } from "@/components/i18n/lang-context";
import { useDict } from "@/components/i18n/use-dict";
import { useFormatTime } from "@/components/i18n/use-format-time";
import { workspaceFor } from "@/content/workspace";
import { listScans, useDeviceStore, type Scan } from "@/lib/device-store";
import { subjectText } from "@/lib/subject-text";

const ICON: Record<string, LucideIcon> = { url: Link2, message: MessageSquareText, qr: QrCode, call: Phone };
const TONE: Record<string, string> = {
  critical: "bg-risk-critical", high: "bg-risk-high", medium: "bg-risk-medium", low: "bg-risk-low", no_known_threat: "bg-risk-none", unable_to_verify: "bg-risk-unknown",
}; // prettier-ignore

/**
 * Activity preview (owner-supplied StackRipple, adapted): up to three latest checks from this device,
 * stacked; "Show all" fans them out, and a link goes to the full history. Handles 0–2 items.
 */
export function StackRipple() {
  const dict = useDict();
  const t = workspaceFor(useLang()).ws;
  const formatTime = useFormatTime();
  const reduce = useReducedMotion();
  const scans = useDeviceStore(() => listScans().slice(0, 3), null as Scan[] | null);
  const [open, setOpen] = useState(false);
  if (!scans || scans.length === 0) return null;
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, damping: 15, stiffness: 200 };
  const offset = (i: number) => (open ? i * 68 : i * 10);
  return (
    <section aria-label={t.tabs.checks} className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-medium text-ink-900">{t.tabs.checks}</h2>
        <Link href="/dashboard/history" className="text-sm font-medium text-brand underline underline-offset-2">{t.open2}</Link>
      </div>
      <motion.div className="relative" animate={{ height: open ? scans.length * 68 : 60 + (scans.length - 1) * 10 }} transition={spring}>
        {scans.map((s, i) => {
          const Icon = ICON[s.input_kind] ?? Link2;
          return (
            <motion.div
              key={s.id}
              className="absolute inset-x-0 flex h-[60px] items-center justify-between gap-3 rounded-xl border border-line bg-paper-sunken px-3"
              style={{ zIndex: scans.length - i }}
              animate={{ y: offset(i), scale: open ? 1 : 1 - i * 0.04 }}
              transition={spring}
              aria-hidden={!open && i > 0 ? true : undefined}
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg text-white ${TONE[s.classification] ?? "bg-ink-500"}`}>
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium text-ink-900">{subjectText(s, dict)}</span>
                  <span className="text-xs text-ink-500">{dict.report.risk[s.classification]}</span>
                </span>
              </span>
              <time dateTime={s.created_at} className="shrink-0 text-xs text-ink-500">{formatTime(s.created_at)}</time>
            </motion.div>
          );
        })}
      </motion.div>
      {scans.length > 1 && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="mx-auto inline-flex h-8 items-center gap-1 rounded-xl border border-line bg-surface px-3 text-xs text-ink-700 hover:text-ink-900"
        >
          {open ? t.cancel : t.tabs.checks}
          <ChevronDown aria-hidden="true" className={`size-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      )}
    </section>
  );
}
