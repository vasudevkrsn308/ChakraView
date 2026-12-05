"use client";

import { useDict } from "@/components/i18n/use-dict";
import { CircleCheck, CircleX, RotateCcw } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import type { QuizQuestion } from "@/content/lessons";
import { cn } from "@/lib/cn";
import { apiRequest } from "@/lib/api/client";
import { refreshSession, useAuth } from "@/features/auth/session";
import { saveProgress, useProgress } from "./progress";

/** Knowledge check: one question at a time, instant explanation, result saved on this device. */
export function Quiz({ slug, questions }: { slug: string; questions: QuizQuestion[] }) {
  const t = useDict().learn;
  const baseId = useId();
  const progress = useProgress()[slug];
  const auth = useAuth();
  const [synced, setSynced] = useState<boolean | null>(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const [saved, setSaved] = useState(true);

  const q = questions[index];
  const answered = picked !== null;

  const choose = (i: number) => {
    if (answered || !q) return;
    setPicked(i);
    if (i === q.answer) setCorrect((c) => c + 1);
  };

  const next = () => {
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      setPicked(null);
    } else {
      setDone(true);
      setSaved(saveProgress(slug, { completed: true, score: correct, total: questions.length }));
      const score = Math.round((correct / questions.length) * 100);
      // If the sign-in check hasn't finished yet, wait for it rather than skipping the sync.
      void (auth.status === "loading" ? refreshSession() : Promise.resolve(auth)).then((a) => {
        if (a.status !== "signed_in") return;
        apiRequest("PUT", `/learning/progress/${slug}`, { status: "completed", quiz_score: score }).then(
          () => setSynced(true),
          () => setSynced(false),
        );
      });
    }
  };

  const restart = () => {
    setIndex(0);
    setPicked(null);
    setCorrect(0);
    setDone(false);
  };

  if (done) {
    const all = correct === questions.length;
    return (
      <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-6" role="status">
        <p className="text-xl font-medium text-ink-900">
          {t.gotRight(correct, questions.length, all)}
        </p>
        <p className="text-ink-700">
          {all
            ? t.allRight
            : t.readAgain}
        </p>
        <p className="text-sm text-ink-500">
          {synced === true
            ? t.savedAccount
            : saved
              ? t.savedDevice
              : t.notSaved}
          {synced === false && t.syncLater}
        </p>
        <Button variant="secondary" onClick={restart} className="w-fit">
          <RotateCcw aria-hidden="true" className="size-4" /> {t.tryAgain}
        </Button>
      </div>
    );
  }

  if (!q) return null;
  return (
    <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-6">
      <div className="flex items-center justify-between gap-3 text-sm text-ink-500">
        <span>
          {t.questionOf(index + 1, questions.length)}
        </span>
        {progress?.completed && <span>{t.completedBefore(progress.score, progress.total)}</span>}
      </div>
      <fieldset className="flex flex-col gap-3">
        <legend id={`${baseId}-q`} className="mb-2 text-lg font-medium text-ink-900">
          {q.question}
        </legend>
        {q.options.map((opt, i) => {
          const isAnswer = i === q.answer;
          const isPicked = i === picked;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => choose(i)}
              aria-pressed={isPicked}
              disabled={answered && !isPicked && !isAnswer}
              className={cn(
                "flex min-h-12 items-center justify-between gap-3 rounded-[var(--radius-control)] border px-4 py-3 text-left text-ink-900 transition-colors",
                !answered && "border-line-strong hover:border-ink-700 hover:bg-paper-sunken",
                answered && isAnswer && "border-risk-none bg-surface",
                answered && isPicked && !isAnswer && "border-risk-critical",
                answered && !isPicked && !isAnswer && "border-line opacity-60",
              )}
            >
              <span>{opt}</span>
              {answered && isAnswer && (
                <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-risk-none">
                  <CircleCheck aria-hidden="true" className="size-5" /> Right answer
                </span>
              )}
              {answered && isPicked && !isAnswer && (
                <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-risk-critical">
                  <CircleX aria-hidden="true" className="size-5" /> Your answer
                </span>
              )}
            </button>
          );
        })}
      </fieldset>
      <div aria-live="polite">
        {answered && (
          <div className="flex flex-col gap-3">
            <p className="text-ink-900">
              <strong>{picked === q.answer ? t.correct : t.notQuite} </strong>
              {q.explanation}
            </p>
            <Button onClick={next} className="w-fit">
              {index + 1 < questions.length ? t.nextQuestion : t.seeResult}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
