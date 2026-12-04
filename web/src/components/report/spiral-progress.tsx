import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/cn";

export type StageStatus = "pending" | "running" | "done" | "unavailable";
export type Stage = { key: string; label: string; status: StageStatus; note?: string };

const STATUS_TEXT: Record<StageStatus, string> = {
  pending: "Waiting",
  running: "Checking…",
  done: "Done",
  unavailable: "Unavailable",
};

/**
 * The brand spiral doing real work: one concentric ring per analysis layer, outermost first
 * (format → reputation → patterns → AI). DESIGN.md §1, §8. Screen readers get the same text
 * through a polite live region.
 */
export function SpiralProgress({ stages, compact = false }: { stages: Stage[]; compact?: boolean }) {
  const size = compact ? 72 : 132;
  const stroke = compact ? 4 : 6;
  const gap = compact ? 4 : 7;
  const c = size / 2;
  return (
    <div className={cn("flex items-center", compact ? "gap-4" : "gap-6")}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="shrink-0 -rotate-90">
        {stages.map((s, i) => {
          const r = c - stroke / 2 - i * (stroke + gap);
          if (r <= stroke) return null;
          const len = 2 * Math.PI * r;
          const progress = s.status === "done" || s.status === "unavailable" ? 1 : s.status === "running" ? 0.35 : 0;
          return (
            <g key={s.key}>
              <circle cx={c} cy={c} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
              <circle
                cx={c}
                cy={c}
                r={r}
                fill="none"
                stroke={s.status === "unavailable" ? "var(--ink-500)" : "var(--brand-600)"}
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={s.status === "unavailable" ? `${stroke} ${stroke * 1.6}` : `${len} ${len}`}
                strokeDashoffset={s.status === "unavailable" ? 0 : len * (1 - progress)}
                className={cn(
                  "transition-[stroke-dashoffset] duration-[var(--dur-large)] ease-[var(--ease-out)]",
                  s.status === "running" && "spiral-running",
                )}
                style={{ transformOrigin: "center" }}
              />
            </g>
          );
        })}
      </svg>
      <ol className="flex flex-col gap-1.5" aria-live="polite">
        {stages.map((s) => (
          <li key={s.key} className="flex items-start gap-2.5 text-[0.9375rem] leading-snug">
            <span
              aria-hidden="true"
              className={cn(
                "mt-px inline-flex size-5 shrink-0 items-center justify-center rounded-full border",
                s.status === "done" && "stage-dot-pop border-brand bg-brand text-[var(--surface)]",
                s.status === "running" && "border-brand",
                s.status === "pending" && "border-line-strong",
                s.status === "unavailable" && "border-dashed border-ink-500 text-ink-500",
              )}
            >
              {s.status === "done" && <Check className="size-3" strokeWidth={3} />}
              {s.status === "unavailable" && <Minus className="size-3" strokeWidth={3} />}
              {s.status === "running" && <span className="size-1.5 animate-pulse rounded-full bg-brand" />}
            </span>
            <span className="flex flex-col">
              <span className={cn(s.status === "pending" ? "text-ink-500" : "text-ink-900")}>{s.label}</span>
              <span className={cn("text-sm text-ink-500", compact && "sr-only")}>
                {s.note ?? STATUS_TEXT[s.status]}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
