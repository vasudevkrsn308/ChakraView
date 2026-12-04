"use client";

import { Tabs as T } from "radix-ui";
import type { ReactNode } from "react";

type TabsProps = {
  label: string;
  tabs: { value: string; label: string; content: ReactNode }[];
  defaultValue?: string;
};

/** Arrow-key navigable tabs (Radix). */
export function Tabs({ label, tabs, defaultValue }: TabsProps) {
  return (
    <T.Root defaultValue={defaultValue ?? tabs[0]?.value}>
      <T.List aria-label={label} className="flex gap-1 border-b border-line">
        {tabs.map((t) => (
          <T.Trigger
            key={t.value}
            value={t.value}
            className="-mb-px h-11 border-b-2 border-transparent px-3 text-[0.9375rem] font-medium text-ink-700 hover:text-ink-900 data-[state=active]:border-brand data-[state=active]:text-ink-900"
          >
            {t.label}
          </T.Trigger>
        ))}
      </T.List>
      {tabs.map((t) => (
        <T.Content key={t.value} value={t.value} className="pt-4">
          {t.content}
        </T.Content>
      ))}
    </T.Root>
  );
}
