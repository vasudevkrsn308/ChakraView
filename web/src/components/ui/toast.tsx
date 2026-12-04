"use client";

import { X } from "lucide-react";
import { Toast as T } from "radix-ui";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type ToastKind = "info" | "success" | "error";
type ToastItem = { id: number; kind: ToastKind; title: string; body?: string };

const ToastContext = createContext<((t: Omit<ToastItem, "id">) => void) | null>(null);

/** Errors stay until dismissed; others auto-dismiss after 5 s (DESIGN.md §8). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const push = useCallback((t: Omit<ToastItem, "id">) => {
    setItems((prev) => [...prev, { ...t, id: Date.now() + Math.random() }]);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      <T.Provider swipeDirection="right" label="Notification">
        {children}
        {items.map((t) => (
          <T.Root
            key={t.id}
            type={t.kind === "error" ? "foreground" : "background"}
            duration={t.kind === "error" ? Infinity : 5000}
            onOpenChange={(open) => {
              if (!open) setItems((prev) => prev.filter((i) => i.id !== t.id));
            }}
            className={cn(
              "flex items-start gap-3 rounded-[var(--radius-card)] border bg-surface p-4 shadow-[var(--shadow-float)]",
              "data-[state=open]:animate-[rise-in_var(--dur-medium)_var(--ease-out)]",
              t.kind === "error" ? "border-risk-critical" : "border-line",
            )}
          >
            <div className="flex flex-1 flex-col gap-0.5">
              <T.Title className="font-semibold text-ink-900">{t.title}</T.Title>
              {t.body && <T.Description className="text-sm text-ink-700">{t.body}</T.Description>}
            </div>
            <T.Close
              aria-label="Dismiss"
              className="inline-flex size-8 items-center justify-center rounded-[var(--radius-control)] text-ink-500 hover:bg-paper-sunken"
            >
              <X aria-hidden="true" className="size-4" />
            </T.Close>
          </T.Root>
        ))}
        <T.Viewport className="fixed inset-x-4 bottom-4 z-50 flex flex-col gap-2 outline-none sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-96" />
      </T.Provider>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const push = useContext(ToastContext);
  if (!push) throw new Error("useToast must be used inside <ToastProvider>");
  return push;
}
