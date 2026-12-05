"use client";

import { useDict } from "@/components/i18n/use-dict";
import { ALargeSmall } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import { SENIOR_KEY } from "@/features/intro/prepaint";

const EVENT = "cv-senior-mode";

function read(): boolean {
  return document.documentElement.getAttribute("data-senior") === "on";
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

export function setSeniorMode(on: boolean) {
  if (on) document.documentElement.setAttribute("data-senior", "on");
  else document.documentElement.removeAttribute("data-senior");
  try {
    if (on) localStorage.setItem(SENIOR_KEY, "1");
    else localStorage.removeItem(SENIOR_KEY);
  } catch {
    /* storage blocked: still works for this visit */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function useSeniorMode(): boolean {
  return useSyncExternalStore(subscribe, read, () => false);
}

/** "Larger text & simpler view" switch (aria-pressed toggle button). */
export function SeniorToggle({ variant = "compact" }: { variant?: "compact" | "full" }) {
  const on = useSeniorMode();
  const t = useDict();
  return (
    <button
      type="button"
      aria-pressed={on}
      title={variant === "compact" ? t.senior.compact : undefined}
      onClick={() => setSeniorMode(!on)}
      className={cn(
        "inline-flex items-center gap-2 rounded-[var(--radius-control)] font-medium whitespace-nowrap transition-colors",
        variant === "compact" ? "h-10 px-3 text-[0.9375rem]" : "h-12 border px-4 text-base",
        on
          ? "border-ink-900 bg-ink-900 text-[var(--surface)]"
          : variant === "compact"
            ? "text-ink-700 hover:bg-paper-sunken hover:text-ink-900"
            : "border-line-strong text-ink-900 hover:bg-paper-sunken",
      )}
    >
      <ALargeSmall aria-hidden="true" className="size-5" />
      {variant === "compact" ? (
        // Icon only on laptop widths so the signed-in header row fits; the name stays for screen readers.
        <span className="sr-only 2xl:not-sr-only">{t.senior.compact}</span>
      ) : on ? (
        t.senior.on
      ) : (
        t.senior.turnOn
      )}
    </button>
  );
}
