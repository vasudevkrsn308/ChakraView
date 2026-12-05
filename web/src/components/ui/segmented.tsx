"use client";

import type { LucideIcon } from "lucide-react";
import { ToggleGroup } from "radix-ui";
import { cn } from "@/lib/cn";

export type SegmentOption<T extends string> = { value: T; label: string; icon?: LucideIcon };

type SegmentedProps<T extends string> = {
  label: string;
  options: SegmentOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  className?: string;
  /** "grid": equal tiles, icon above label (3 per row on phones, 5 from sm). */
  layout?: "inline" | "grid";
};

/**
 * Single-choice switcher (e.g. Link · Message · QR · Call).
 * Arrow keys move between options; scrolls horizontally on narrow screens (DESIGN.md §10).
 */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onValueChange,
  className,
  layout = "inline",
}: SegmentedProps<T>) {
  const grid = layout === "grid";
  return (
    <ToggleGroup.Root
      type="single"
      aria-label={label}
      value={value}
      onValueChange={(v) => v && onValueChange(v as T)}
      className={cn(
        grid
          ? "grid gap-1 rounded-[var(--radius-card)] border border-line bg-paper-sunken p-1"
          : "flex max-w-full flex-wrap gap-1 rounded-[var(--radius-card)] border border-line bg-paper-sunken p-1",
        className,
      )}
      // One equal column per option, so the row is always full (no empty slots when options change).
      style={grid ? { gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` } : undefined}
    >
      {options.map(({ value: v, label: text, icon: Icon }) => (
        <ToggleGroup.Item
          key={v}
          value={v}
          className={cn(
            grid
              ? "flex h-16 flex-col items-center justify-center gap-1 rounded-[var(--radius-control)] px-1 text-sm font-medium text-ink-700"
              : "inline-flex h-10 shrink-0 items-center gap-2 rounded-[var(--radius-control)] px-3.5 text-[0.9375rem] font-medium text-ink-700",
            "transition-colors duration-[var(--dur-small)] hover:text-ink-900",
            "data-[state=on]:bg-surface data-[state=on]:text-ink-900 data-[state=on]:shadow-[var(--shadow-float)]",
          )}
        >
          {Icon && <Icon aria-hidden="true" className="size-4" strokeWidth={1.75} />}
          {text}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}
