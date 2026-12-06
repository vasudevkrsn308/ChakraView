"use client";

import { ArrowRight, RotateCcw } from "lucide-react";
import Link from "@/components/i18n/link";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/components/i18n/lang-context";
import { useDict } from "@/components/i18n/use-dict";
import { bandOf, CHECKUP_RESULT_KEY, checkupFor, groupScoresOf, scoreOf, type CheckupAnswer, type CheckupResult } from "@/content/checkup";
import { cn } from "@/lib/cn";

const CHOICES: CheckupAnswer[] = ["yes", "no", "unsure"];

const TONE = {
  good: "var(--risk-none)",
  fair: "var(--risk-medium)",
  weak: "var(--risk-high)",
} as const;

/** Safety checkup. Everything stays in this component's state: nothing is sent or stored. */
export function Checkup() {
  const t = useDict().checkup;
  const CHECKUP = checkupFor(useLang());
  const GROUPS = [...new Set(CHECKUP.map((q) => q.group))];
  const [answers, setAnswers] = useState<Record<string, CheckupAnswer>>({});
  const [done, setDone] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const answered = CHECKUP.filter((q) => answers[q.id]).length;
  const complete = answered === CHECKUP.length;

  const finish = () => {
    setDone(true);
    // Keep only the scores on this device for the Stats page; answers are not stored.
    try {
      const result: CheckupResult = { score: scoreOf(answers), groups: groupScoresOf(answers), at: new Date().toISOString() };
      localStorage.setItem(CHECKUP_RESULT_KEY, JSON.stringify(result));
    } catch {
      /* storage blocked: nothing to keep */
    }
    window.requestAnimationFrame(() => resultRef.current?.focus());
  };
  const restart = () => {
    setAnswers({});
    setDone(false);
  };

  if (done) {
    const score = scoreOf(answers);
    const tone = bandOf(score);
    const band = t.bands[tone];
    // Biggest wins first: heaviest habits that were "no" or "not sure".
    const gaps = CHECKUP.filter((q) => answers[q.id] !== "yes").sort((a, b) => b.weight - a.weight);
    return (
      <div ref={resultRef} tabIndex={-1} className="flex flex-col gap-8 outline-none" aria-live="polite">
        <section className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-6 sm:flex-row sm:items-center sm:gap-8">
          <p className="flex items-baseline gap-1 tabular-nums" style={{ color: TONE[tone] }}>
            <span className="text-6xl font-medium">{score}</span>
            <span className="text-xl">/ 100</span>
          </p>
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-medium text-ink-900">{band.label}</h2>
            <p className="text-ink-700">{band.summary}</p>
            <p className="text-sm text-ink-500">
              {t.disclaimer}
            </p>
          </div>
        </section>

        {gaps.length > 0 && (
          <section aria-labelledby="gaps-h" className="flex flex-col gap-4">
            <h2 id="gaps-h" className="text-xl font-medium text-ink-900">
              {t.gaps(gaps.length)}
            </h2>
            <ol className="flex flex-col gap-3">
              {gaps.map((q, i) => (
                <li key={q.id} className="flex gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-4">
                  <span
                    aria-hidden="true"
                    className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-paper-sunken text-sm font-medium tabular-nums text-ink-700"
                  >
                    {i + 1}
                  </span>
                  <div className="flex flex-col gap-1">
                    <p className="text-ink-900">{q.tip}</p>
                    {q.link && (
                      <Link
                        href={q.link.href}
                        className="inline-flex w-fit items-center gap-1 text-sm font-medium text-brand underline-offset-2 hover:underline"
                      >
                        {q.link.label} <ArrowRight aria-hidden="true" className="size-3.5" />
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        <Button variant="secondary" onClick={restart} className="w-fit">
          <RotateCcw aria-hidden="true" className="size-4" /> {t.again}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {GROUPS.map((group) => (
        <section key={group} aria-label={group} className="flex flex-col gap-3">
          <h2 className="text-lg font-medium text-ink-900">{group}</h2>
          {CHECKUP.filter((q) => q.group === group).map((q) => (
            <fieldset key={q.id} className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-4">
              <legend className="sr-only">{q.question}</legend>
              <p aria-hidden="true" className="text-ink-900">
                {q.question}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {CHOICES.map((value) => {
                  const c = { value, label: t.choices[value] };
                  const checked = answers[q.id] === c.value;
                  return (
                    <label
                      key={c.value}
                      className={cn(
                        "flex h-11 cursor-pointer items-center justify-center rounded-[var(--radius-control)] border text-[0.9375rem] font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--brand-600)]",
                        checked ? "border-ink-900 bg-ink-900 text-[var(--surface)]" : "border-line-strong text-ink-900 hover:border-ink-700",
                      )}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        value={c.value}
                        checked={checked}
                        onChange={() => setAnswers((a) => ({ ...a, [q.id]: c.value }))}
                        className="sr-only"
                      />
                      {c.label}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </section>
      ))}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
        <Button size="lg" onClick={finish} disabled={!complete} className="w-full sm:w-fit">
          {t.seeScore}
        </Button>
        <p className="text-sm text-ink-500" aria-live="polite">
          {complete ? t.allDone : t.progress(answered, CHECKUP.length)}
        </p>
      </div>
    </div>
  );
}
