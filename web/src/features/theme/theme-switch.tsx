"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import type { MouseEvent } from "react";
import { useDict } from "@/components/i18n/use-dict";
import { cn } from "@/lib/cn";
import { setTheme, type ThemeChoice, useResolvedTheme, useTheme } from "./theme";

function originOf(e: MouseEvent<HTMLElement>): { x: number; y: number } {
  const r = e.currentTarget.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/** Topbar button: flips between light and dark (an explicit choice, not "system"). */
export function ThemeToggle() {
  const t = useDict();
  const dark = useResolvedTheme() === "dark";
  const label = dark ? t.theme.toLight : t.theme.toDark;
  return (
    <button
      type="button"
      onClick={(e) => setTheme(dark ? "light" : "dark", originOf(e))}
      aria-label={label}
      title={label}
      className="inline-flex size-10 items-center justify-center rounded-[var(--radius-control)] text-ink-700 transition-transform hover:bg-paper-sunken hover:text-ink-900 active:scale-95"
    >
      {dark ? <Sun aria-hidden="true" className="size-5" /> : <Moon aria-hidden="true" className="size-5" />}
    </button>
  );
}

/** Light / Dark / System choice (menu sheet, settings). */
export function ThemeChoiceGroup({ className }: { className?: string }) {
  const t = useDict();
  const choice = useTheme();
  const options: { value: ThemeChoice; label: string; Icon: typeof Sun }[] = [
    { value: "light", label: t.theme.light, Icon: Sun },
    { value: "dark", label: t.theme.dark, Icon: Moon },
    { value: "system", label: t.theme.system, Icon: Monitor },
  ];
  return (
    <div role="radiogroup" aria-label={t.theme.label} className={cn("inline-flex rounded-[var(--radius-control)] border border-line-strong p-1", className)}>
      {options.map(({ value, label, Icon }) => {
        const on = choice === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={(e) => setTheme(value, originOf(e))}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-[calc(var(--radius-control)-2px)] px-3 text-[0.9375rem] font-medium whitespace-nowrap transition-colors",
              on ? "bg-ink-900 text-[var(--surface)]" : "text-ink-700 hover:bg-paper-sunken hover:text-ink-900",
            )}
          >
            <Icon aria-hidden="true" className="size-4" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
