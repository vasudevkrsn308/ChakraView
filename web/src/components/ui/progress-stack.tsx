"use client";

import { Check } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

/** Three steps that tick off in sequence over `duration` ms (owner-supplied ProgressStack, adapted). */
export function ProgressStack({ steps, duration = 3000 }: { steps: string[]; duration?: number }) {
  const [done, setDone] = useState(0);
  useEffect(() => {
    const per = duration / steps.length;
    const timers = steps.map((_, i) => window.setTimeout(() => setDone(i + 1), per * (i + 1)));
    return () => timers.forEach(clearTimeout);
  }, [duration, steps]);
  return (
    <ol role="status" aria-live="polite" className="flex w-72 flex-col gap-3">
      {steps.map((s, i) => {
        const state = i < done ? "done" : i === done ? "active" : "todo";
        return (
          <motion.li
            key={s}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: state === "todo" ? 0.35 : 1, y: 0 }}
            transition={{ duration: 0.35, delay: i * 0.08 }}
            className="flex items-center gap-3 text-sm text-white"
          >
            <span className="relative flex size-6 shrink-0 items-center justify-center rounded-full border border-white/30">
              {state === "done" ? (
                <Check aria-hidden="true" className="size-3.5" />
              ) : state === "active" ? (
                <span aria-hidden="true" className="size-3 animate-spin rounded-full border-2 border-white/25 border-t-white" />
              ) : null}
            </span>
            <span className="flex-1">{s}</span>
            <span className="h-1 w-16 overflow-hidden rounded-full bg-white/15">
              <motion.span
                className="block h-full bg-white"
                initial={{ width: 0 }}
                animate={{ width: state === "todo" ? 0 : state === "done" ? "100%" : "60%" }}
                transition={{ duration: duration / steps.length / 1000, ease: "easeOut" }}
              />
            </span>
          </motion.li>
        );
      })}
    </ol>
  );
}
