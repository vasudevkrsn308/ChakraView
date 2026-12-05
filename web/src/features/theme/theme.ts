"use client";

import { useSyncExternalStore } from "react";
import { THEME_KEY } from "@/features/intro/prepaint";

/**
 * Appearance: Light, Dark or System (follow the device). The choice lives in localStorage and is
 * applied before first paint by the prepaint script (no flash). Signed-in visitors also get it
 * saved to their account preferences by the settings page.
 */
export type ThemeChoice = "light" | "dark" | "system";

const listeners = new Set<() => void>();

function read(): ThemeChoice {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

function prefersDark(): boolean {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

/** The theme actually on screen right now. */
export function resolvedTheme(choice: ThemeChoice = read()): "light" | "dark" {
  return choice === "system" ? (prefersDark() ? "dark" : "light") : choice;
}

function apply(choice: ThemeChoice): void {
  const d = document.documentElement;
  if (choice === "system") d.removeAttribute("data-theme");
  else d.setAttribute("data-theme", choice);
  try {
    if (choice === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
  } catch {
    /* storage blocked: the change still applies for this page */
  }
  listeners.forEach((l) => l());
}

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void> };
};

/**
 * Switch theme. When the visible colours actually change, the new theme spreads from `origin`
 * (the control that was used) like ink on paper: a View Transition whose new snapshot is revealed
 * through an ink-blot mask (globals.css, `.ink-reveal`). Reduced motion or no View Transitions
 * support: the theme simply changes.
 */
export function setTheme(choice: ThemeChoice, origin?: { x: number; y: number }): void {
  const before = resolvedTheme();
  const after = resolvedTheme(choice);
  const doc = document as ViewTransitionDoc;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (before === after || reduce || !doc.startViewTransition) {
    apply(choice);
    return;
  }
  const d = document.documentElement;
  const x = origin?.x ?? window.innerWidth - 40;
  const y = origin?.y ?? 32;
  // The blot's narrowest edge is ~18% of the mask from its centre: size it so even that edge
  // passes the furthest corner of the screen by the end.
  const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  d.style.setProperty("--ink-x", `${x}px`);
  d.style.setProperty("--ink-y", `${y}px`);
  d.style.setProperty("--ink-size", `${Math.ceil(reach * 5.6)}px`);
  d.classList.add("ink-reveal");
  const t = doc.startViewTransition(() => apply(choice));
  t.ready
    .then(() => new Promise((r) => setTimeout(r, 950)))
    .finally(() => d.classList.remove("ink-reveal"));
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", cb);
  return () => {
    listeners.delete(cb);
    mq.removeEventListener("change", cb);
  };
}

export function useTheme(): ThemeChoice {
  return useSyncExternalStore(subscribe, read, () => "system");
}

/** Light or dark as currently shown ("system" resolved). "light" during server rendering. */
export function useResolvedTheme(): "light" | "dark" {
  return useSyncExternalStore(subscribe, () => resolvedTheme(), () => "light");
}
