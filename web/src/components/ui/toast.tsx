"use client";

import { CircleAlert, CircleCheck, Info, TriangleAlert, X, type LucideIcon } from "lucide-react";
import { Toast as T } from "radix-ui";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { useLang } from "@/components/i18n/lang-context";
import { toastTextFor } from "@/content/toast";
import { cn } from "@/lib/cn";

/** success = teal, warning = amber, danger = red, neutral = grey. No blue (owner, 2026-12-06). */
type ToastKind = "success" | "warning" | "danger" | "neutral" | "info" | "error";
type ToastItem = { id: number; kind: ToastKind; title: string; body?: string };

const TONE: Record<"success" | "warning" | "danger" | "neutral", { icon: LucideIcon; ring: string; text: string }> = {
  success: { icon: CircleCheck, ring: "bg-[color-mix(in_srgb,var(--accent-teal)_16%,transparent)]", text: "text-[var(--accent-teal)]" },
  warning: { icon: TriangleAlert, ring: "bg-[color-mix(in_srgb,var(--risk-medium)_16%,transparent)]", text: "text-risk-medium" },
  danger: { icon: CircleAlert, ring: "bg-[color-mix(in_srgb,var(--risk-critical)_16%,transparent)]", text: "text-risk-critical" },
  neutral: { icon: Info, ring: "bg-paper-sunken", text: "text-ink-700" },
};
const toneOf = (k: ToastKind) => (k === "error" ? "danger" : k === "info" ? "neutral" : k);

const ToastContext = createContext<((t: Omit<ToastItem, "id">) => void) | null>(null);

/**
 * Glass pop-up alerts, bottom-right (UI_UPGRADE_PROMPT.md §5). Danger stays until dismissed;
 * others auto-hide after 4 s. Radix Toast announces them to screen readers and supports swipe.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const lang = useLang();
  const text = toastTextFor(lang);
  const [items, setItems] = useState<ToastItem[]>([]);
  const push = useCallback((t: Omit<ToastItem, "id">) => {
    setItems((prev) => [...prev.slice(-3), { ...t, id: Date.now() + Math.random() }]);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      <T.Provider swipeDirection="right" label={text.region}>
        {children}
        {items.map((t) => {
          const tone = TONE[toneOf(t.kind)];
          const Icon = tone.icon;
          const sticky = toneOf(t.kind) === "danger";
          return (
            <T.Root
              key={t.id}
              type={sticky ? "foreground" : "background"}
              duration={sticky ? Infinity : 4000}
              onOpenChange={(open) => {
                if (!open) setItems((prev) => prev.filter((i) => i.id !== t.id));
              }}
              className={cn(
                "toast-glass relative flex items-start gap-3 overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--ink-900)_12%,transparent)] p-4 shadow-[var(--shadow-float)]",
                "bg-[color-mix(in_srgb,var(--surface)_78%,transparent)] backdrop-blur-md",
                "data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=end]:animate-[toast-out_160ms_ease-in]",
                "data-[state=open]:animate-[toast-in_320ms_var(--ease-out)] data-[state=closed]:animate-[toast-out_160ms_ease-in]",
              )}
            >
              <span className={cn("mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full", tone.ring, tone.text)}>
                <Icon aria-hidden="true" className="size-[18px]" />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <T.Title className="text-sm font-semibold text-ink-900">{t.title}</T.Title>
                {t.body && <T.Description className="text-xs text-ink-700">{t.body}</T.Description>}
              </div>
              <T.Close
                aria-label={text.dismiss}
                className="inline-flex size-7 shrink-0 items-center justify-center rounded-[var(--radius-control)] text-ink-500 hover:bg-paper-sunken hover:text-ink-900"
              >
                <X aria-hidden="true" className="size-4" />
              </T.Close>
            </T.Root>
          );
        })}
        <T.Viewport className="fixed inset-x-4 bottom-4 z-[60] flex flex-col gap-3 outline-none sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-96" />
      </T.Provider>
    </ToastContext.Provider>
  );
}

/** Shows a pop-up alert. Safe to call anywhere under the root layout. */
export function useToast() {
  const push = useContext(ToastContext);
  if (!push) throw new Error("useToast must be used inside <ToastProvider>");
  return push;
}
