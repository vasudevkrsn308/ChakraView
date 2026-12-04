"use client";

import { useSyncExternalStore } from "react";

/**
 * Learning progress kept on this device only (until accounts exist, PRD J10).
 * Storage can be blocked (private mode, policies), so every access is guarded and the
 * UI still works without it.
 */
export type LessonProgress = { completed: boolean; score: number; total: number };
type Store = Record<string, LessonProgress>;

const KEY = "cv.learn.progress.v1";
const EVENT = "cv-learn-progress";
const EMPTY: Store = {};
let cache: { raw: string | null; value: Store } = { raw: null, value: EMPTY };

function read(): Store {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cache.raw) return cache.value;
  let value: Store = EMPTY;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (parsed && typeof parsed === "object") value = parsed as Store;
  } catch {
    value = EMPTY;
  }
  cache = { raw, value };
  return value;
}

function subscribe(cb: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) cb();
  };
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function readProgress(): Store {
  return read();
}

export function useProgress(): Store {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function saveProgress(slug: string, p: LessonProgress): boolean {
  try {
    const next = { ...read(), [slug]: p };
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch {
    return false;
  }
}
