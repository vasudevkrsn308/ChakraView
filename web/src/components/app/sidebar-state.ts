"use client";

import { useSyncExternalStore } from "react";

/** Sidebar collapsed/expanded, shared by the public sidebar and the workspace, kept across pages. */
const COLLAPSE_KEY = "cv.sidebar.collapsed";
const listeners = new Set<() => void>();

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === "1";
  } catch {
    return false;
  }
}

export function writeCollapsed(v: boolean) {
  try {
    if (v) localStorage.setItem(COLLAPSE_KEY, "1");
    else localStorage.removeItem(COLLAPSE_KEY);
  } catch {
    /* storage blocked: still toggles for this page */
  }
  listeners.forEach((l) => l());
}

export function useCollapsed(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    readCollapsed,
    () => false,
  );
}
