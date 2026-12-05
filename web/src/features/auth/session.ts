"use client";

import { useSyncExternalStore } from "react";
import { apiGet, apiPost, apiRequest } from "@/lib/api/client";

/**
 * Who is signed in, as the browser sees it. Cosmetic only: the API checks every request.
 * status "loading" until the first /auth/me answer, so pages never flash the wrong state.
 */
export type User = { id: string; email: string; role: string; email_verified?: boolean; created_at?: string | null };
export type AuthState = {
  status: "loading" | "signed_out" | "signed_in";
  user: User | null;
  /** True when the user chose to sign out (or deleted their account) in this tab. */
  intentional?: boolean;
};

let state: AuthState = { status: "loading", user: null };
const listeners = new Set<() => void>();
let started = false;

function set(next: AuthState) {
  state = next;
  listeners.forEach((l) => l());
}

export async function refreshSession(): Promise<AuthState> {
  try {
    const user = await apiGet<User | null>("/auth/me");
    set(user ? { status: "signed_in", user } : { status: "signed_out", user: null });
  } catch {
    set({ status: "signed_out", user: null });
  }
  return state;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (!started) {
    started = true;
    void refreshSession();
  }
  return () => listeners.delete(cb);
}

const SERVER: AuthState = { status: "loading", user: null };

export function useAuth(): AuthState {
  return useSyncExternalStore(subscribe, () => state, () => SERVER);
}

export async function signIn(email: string, password: string): Promise<User> {
  const user = await apiPost<User>("/auth/login", { email, password });
  set({ status: "signed_in", user });
  return user;
}

export async function register(email: string, password: string): Promise<User> {
  const user = await apiPost<User>("/auth/register", { email, password });
  set({ status: "signed_in", user });
  return user;
}

export async function signOut(): Promise<void> {
  try {
    await apiPost<void>("/auth/logout", {});
  } finally {
    set({ status: "signed_out", user: null, intentional: true });
  }
}

export function markSignedOut() {
  set({ status: "signed_out", user: null, intentional: true });
}

export { apiRequest };

const PROBE_ORIGIN = "https://chakraview.invalid";

/**
 * Only same-site paths after sign-in (no open redirects). Browsers silently drop tabs and
 * newlines in URLs and treat "\\" like "/", so "/<tab>/evil.com" would become "//evil.com".
 * Reject control characters and backslashes, then confirm the parsed origin is unchanged.
 */
export function safeNext(raw: string | null, fallback = "/dashboard"): string {
  if (!raw || /[\u0000-\u001F\u007F\\]/.test(raw) || !raw.startsWith("/") || raw.startsWith("//")) return fallback;
  try {
    const url = new URL(raw, PROBE_ORIGIN);
    if (url.origin !== PROBE_ORIGIN) return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}
