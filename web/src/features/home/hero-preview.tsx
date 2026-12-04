import { ListChecks, MessageSquareText } from "lucide-react";
import { SpiralProgress, type Stage } from "@/components/report/spiral-progress";
import { RISK, SOURCE_LABEL } from "@/components/report/risk-meta";

/**
 * Home hero visual (unslop suggestion 1): a small, clearly labelled EXAMPLE of what a check
 * returns, built from the real report styling. Static and fictional (spec §18.1: sample data
 * must be labelled). The stages are honest about today's build: reputation lists and AI are
 * shown as not set up, exactly as a live check would show them.
 */

const STAGES: Stage[] = [
  { key: "format", label: "Format & structure", status: "done" },
  { key: "patterns", label: "Scam patterns", status: "done", note: "3 warning signs" },
  { key: "reputation", label: "Reputation lists", status: "unavailable", note: "Not set up yet" },
  { key: "ai", label: "AI interpretation", status: "unavailable", note: "Not set up yet" },
];

const SIGNS = [
  { title: "Threatens to block your account", source: "deterministic" as const },
  { title: "Link imitates a bank but isn't one", source: "deterministic" as const },
  { title: "Pushes you to act today", source: "deterministic" as const },
];

export function HeroPreview() {
  const risk = RISK.high;
  const Icon = risk.icon;
  return (
    <figure
      aria-label="Example check result, using a fictional message"
      className="flex w-full max-w-[30rem] flex-col overflow-hidden rounded-[var(--radius-sheet)] border border-line bg-surface shadow-[var(--shadow-float)]"
    >
      <figcaption className="flex items-center justify-between gap-3 border-b border-line px-5 py-3 text-sm text-ink-500">
        <span>Example result</span>
        <span>Fictional message</span>
      </figcaption>

      <div className="flex flex-col gap-5 p-5">
        <div className="flex gap-3">
          <MessageSquareText aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-ink-500" strokeWidth={1.75} />
          <p className="rounded-[var(--radius-card)] rounded-tl-sm bg-paper-sunken px-4 py-3 text-[0.9375rem] text-ink-900">
            Dear customer, your bank KYC has expired. Account will be blocked today. Update now:{" "}
            <span className="font-mono text-sm break-words">kyc-update-bank.example-alerts.test</span>
          </p>
        </div>

        <SpiralProgress compact stages={STAGES} />

        <div className="relative flex flex-col gap-1 overflow-hidden rounded-[var(--radius-card)] border border-line py-4 pr-4 pl-6">
          <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5" style={{ background: risk.band }} />
          <p className="inline-flex items-center gap-2 text-lg font-medium" style={{ color: risk.color }}>
            <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
            {risk.label}
          </p>
          <p className="text-[0.9375rem] text-ink-700">Don&apos;t open the link or share any OTP, PIN or bank details.</p>
        </div>

        <ul className="hidden flex-col gap-2 sm:flex" aria-label="Warning signs found">
          {SIGNS.map((s) => (
            <li key={s.title} className="flex items-center justify-between gap-3 text-[0.9375rem]">
              <span className="text-ink-900">{s.title}</span>
              <span className="shrink-0 rounded-full bg-paper-sunken px-2 py-0.5 text-xs font-medium text-ink-700">
                {SOURCE_LABEL[s.source]}
              </span>
            </li>
          ))}
        </ul>

        <p className="inline-flex items-start gap-2 border-t border-line pt-4 text-sm text-ink-500">
          <ListChecks aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
          Every result shows what was checked, and what couldn&apos;t be.
        </p>
      </div>
    </figure>
  );
}
