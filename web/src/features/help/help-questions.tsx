"use client";

import { ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import type { Scenario } from "@/content/help";

type Labels = { whatHappened: string; now: string; day: string; keep: string };

function Steps({ title, items, tone }: { title: string; items: string[]; tone: "now" | "day" | "keep" }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className={tone === "now" ? "text-sm font-medium text-risk-high" : "text-sm font-medium text-ink-500"}>{title}</h3>
      <ol className={tone === "keep" ? "flex list-disc flex-col gap-1.5 pl-5 text-ink-700" : "flex flex-col gap-2"}>
        {items.map((s, i) =>
          tone === "keep" ? (
            <li key={s}>{s}</li>
          ) : (
            <li key={s} className="flex gap-3 text-ink-900">
              <span
                aria-hidden="true"
                className={
                  tone === "now"
                    ? "mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-ink-900 text-sm font-medium text-[var(--surface)] tabular-nums"
                    : "mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-paper-sunken text-sm font-medium text-ink-700 tabular-nums"
                }
              >
                {i + 1}
              </span>
              <span>{s}</span>
            </li>
          ),
        )}
      </ol>
    </div>
  );
}

/**
 * "What happened?" as a compact list of questions only (owner, 2026-12-06). Each opens the full
 * answer in a pop-up (focus-trapped, Esc closes, focus returns). /help#<id> opens that answer.
 */
export function HelpQuestions({ scenarios, labels }: { scenarios: Scenario[]; labels: Labels }) {
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (scenarios.some((s) => s.id === id)) setOpenId(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [scenarios]);

  return (
    <section aria-labelledby="what-happened-h" className="flex flex-col gap-3">
      <h2 id="what-happened-h" className="text-xl font-medium text-ink-900">
        {labels.whatHappened}
      </h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {scenarios.map((s) => (
          <li key={s.id} id={s.id} className="scroll-mt-6">
            <Dialog
              open={openId === s.id}
              onOpenChange={(o) => setOpenId(o ? s.id : null)}
              title={s.title}
              trigger={
                <button
                  type="button"
                  className="group flex min-h-14 w-full items-center justify-between gap-3 rounded-[var(--radius-card)] border border-line bg-surface px-4 py-3 text-left font-medium text-ink-900 transition-[border-color,transform] hover:border-ink-700 active:scale-[0.99]"
                >
                  <span>{s.title}</span>
                  <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-ink-500 transition-transform group-hover:translate-x-0.5" />
                </button>
              }
            >
              <div className="flex flex-col gap-5">
                <Steps title={labels.now} items={s.now} tone="now" />
                <Steps title={labels.day} items={s.day} tone="day" />
                <Steps title={labels.keep} items={s.keep} tone="keep" />
              </div>
            </Dialog>
          </li>
        ))}
      </ul>
    </section>
  );
}
