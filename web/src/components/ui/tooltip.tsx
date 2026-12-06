"use client";

import { Tooltip as T } from "radix-ui";
import type { ReactNode } from "react";

/** Supplementary hint only; never the sole place information lives (DESIGN.md §8). */
export function Tooltip({ content, children, side = "top" }: { content: string; children: ReactNode; side?: "top" | "right" | "bottom" | "left" }) {
  return (
    <T.Provider delayDuration={400}>
      <T.Root>
        <T.Trigger asChild>{children}</T.Trigger>
        <T.Portal>
          <T.Content
            side={side}
            sideOffset={6}
            className="z-50 max-w-64 rounded-[var(--radius-control)] bg-ink-900 px-2.5 py-1.5 text-sm text-paper"
          >
            {content}
            <T.Arrow className="fill-ink-900" />
          </T.Content>
        </T.Portal>
      </T.Root>
    </T.Provider>
  );
}
