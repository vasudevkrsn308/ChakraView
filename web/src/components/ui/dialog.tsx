"use client";

import { X } from "lucide-react";
import { Dialog as D } from "radix-ui";
import type { ReactNode } from "react";
import { useLang } from "@/components/i18n/lang-context";
import { toastTextFor } from "@/content/toast";
import { cn } from "@/lib/cn";

type DialogProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactNode;
  title: string;
  description?: string;
  children: ReactNode;
  /** "sheet" docks to the bottom on small screens (DESIGN.md §8). */
  variant?: "dialog" | "sheet";
};

/** Focus-trapped, Esc closes, focus returns to the trigger (Radix Dialog, WAI-ARIA APG). */
export function Dialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  variant = "dialog",
}: DialogProps) {
  const lang = useLang();
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <D.Trigger asChild>{trigger}</D.Trigger>}
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-40 bg-[rgb(18_20_24/0.5)] data-[state=open]:animate-[fade-in_var(--dur-small)_var(--ease-out)]" />
        <D.Content
          className={cn(
            "fixed z-50 flex max-h-[90dvh] flex-col gap-4 overflow-y-auto border border-line bg-surface p-6 shadow-[var(--shadow-float)]",
            variant === "sheet"
              ? "inset-x-0 bottom-0 rounded-t-[var(--radius-sheet)] sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:w-[min(32rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[var(--radius-sheet)]"
              : "top-1/2 left-1/2 w-[min(32rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-sheet)]",
            "data-[state=open]:animate-[rise-in_var(--dur-medium)_var(--ease-out)]",
          )}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <D.Title className="text-xl font-medium text-ink-900">{title}</D.Title>
              {description ? (
                <D.Description className="text-ink-700">{description}</D.Description>
              ) : (
                <D.Description className="sr-only">{title}</D.Description>
              )}
            </div>
            <D.Close
              aria-label={toastTextFor(lang).dismiss}
              className="-mt-1 -mr-2 inline-flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-control)] text-ink-700 hover:bg-paper-sunken"
            >
              <X aria-hidden="true" className="size-5" />
            </D.Close>
          </div>
          {children}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
