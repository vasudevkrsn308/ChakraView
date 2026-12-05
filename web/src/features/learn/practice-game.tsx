"use client";

import { useDict } from "@/components/i18n/use-dict";
import { CircleCheck, CircleX, MessageSquare, Phone, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { PracticeItem } from "@/content/practice";

export function PracticeGame({ items }: { items: PracticeItem[] }) {
  const t = useDict().learn;
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const item = items[index];
  if (finished || !item) {
    return (
      <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-6" role="status">
        <p className="text-2xl font-medium text-ink-900">
          {t.spotted(score, items.length)}
        </p>
        <p className="text-ink-700">
          {score === items.length
            ? t.excellent
            : t.eachWrong}
        </p>
        <Button
          variant="secondary"
          className="w-fit"
          onClick={() => {
            setIndex(0);
            setGuess(null);
            setScore(0);
            setFinished(false);
          }}
        >
          <RotateCcw aria-hidden="true" className="size-4" /> {t.playAgain}
        </Button>
      </div>
    );
  }

  const answered = guess !== null;
  const right = answered && guess === item.isScam;
  const Icon = item.channel === "Phone call" ? Phone : MessageSquare;

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-ink-500">
        {t.messageOf(index + 1, items.length, score)}
      </p>
      <figure className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5">
        <figcaption className="flex items-center gap-2 text-sm text-ink-700">
          <Icon aria-hidden="true" className="size-4" />
          <span className="font-medium">{t.channels[item.channel]}</span>
          <span aria-hidden="true">·</span>
          <span>{item.sender}</span>
        </figcaption>
        <blockquote className="max-w-prose rounded-[var(--radius-card)] rounded-tl-sm bg-paper-sunken p-4 text-ink-900">
          {item.message}
        </blockquote>
      </figure>

      {!answered ? (
        <div className="flex flex-col gap-3 sm:flex-row" role="group" aria-label={t.yourAnswer}>
          <Button
            size="lg"
            variant="danger"
            onClick={() => {
              setGuess(true);
              if (item.isScam) setScore((s) => s + 1);
            }}
          >
            {t.looksScam}
          </Button>
          <Button
            size="lg"
            variant="secondary"
            onClick={() => {
              setGuess(false);
              if (!item.isScam) setScore((s) => s + 1);
            }}
          >
            {t.looksGenuine}
          </Button>
        </div>
      ) : (
        <div aria-live="polite" className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5">
          <p className={right ? "inline-flex items-center gap-2 font-medium text-risk-none" : "inline-flex items-center gap-2 font-medium text-risk-critical"}>
            {right ? <CircleCheck aria-hidden="true" className="size-5" /> : <CircleX aria-hidden="true" className="size-5" />}
            {right ? t.correct : t.notQuite} {item.isScam ? t.isScam : t.isGenuine}
          </p>
          <p className="font-medium text-ink-900">{item.isScam ? t.warningSigns : t.whyGenuine}</p>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-ink-700">
            {item.why.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
          {!item.isScam && (
            <p className="text-sm text-ink-500">
              {t.genuineNote}
            </p>
          )}
          <Button
            className="w-fit"
            onClick={() => {
              if (index + 1 < items.length) {
                setIndex(index + 1);
                setGuess(null);
              } else setFinished(true);
            }}
          >
            {index + 1 < items.length ? t.nextMessage : t.seeScore}
          </Button>
        </div>
      )}
    </div>
  );
}
