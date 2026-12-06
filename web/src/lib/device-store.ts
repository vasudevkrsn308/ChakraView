"use client";

import { useSyncExternalStore } from "react";
import type { Assessment, Classification } from "@/lib/api/assessment";

/**
 * Everything personal lives on this device only (owner decision 2026-12-06: no accounts, every
 * feature for everyone). Nothing here is sent to ChakraView. Stored in localStorage; clearing the
 * browser erases it. Message text is never stored: a check keeps only its type, context, result and,
 * for links/QR, the website's domain (same rule the server used: AGENTS.md "store metadata").
 */

export type Scan = {
  id: string;
  input_kind: Assessment["input_kind"];
  context: string;
  classification: Classification;
  /** Website domain for links and QR codes; empty for messages and calls. */
  subject_label: string;
  created_at: string;
  report_id: string | null;
};
export type Report = {
  id: string;
  scan_id: string;
  title: string;
  classification: Classification;
  input_kind: Assessment["input_kind"];
  created_at: string;
  assessment: Assessment;
};
export type Profile = { display_name: string | null; avatar: string | null };
export type Prefs = { notify_in_app: boolean };
export type DayCount = { date: string; danger: number; caution: number; clear: number; unknown: number };

const KEYS = { scans: "cv.history.v1", reports: "cv.reports.v1", profile: "cv.profile.v1", prefs: "cv.prefs.v1" } as const;
const MAX_SCANS = 200;
const MAX_REPORTS = 50;

const listeners = new Set<() => void>();
let version = 0;
const cache = new Map<string, unknown>();

function read<T>(key: string, fallback: T): T {
  if (cache.has(key)) return cache.get(key) as T;
  let value = fallback;
  try {
    const raw = localStorage.getItem(key);
    if (raw) value = JSON.parse(raw) as T;
  } catch {
    value = fallback;
  }
  cache.set(key, value);
  return value;
}

function write<T>(key: string, value: T) {
  cache.set(key, value);
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: kept for this page only */
  }
  version++;
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key && (Object.values(KEYS) as string[]).includes(e.key)) {
      cache.delete(e.key);
      version++;
      listeners.forEach((l) => l());
    }
  });
}

/** Re-renders when anything in the device store changes (this tab or another). */
export function useDeviceStore<T>(select: () => T, server: T): T {
  const v = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => version,
    () => -1,
  );
  // -1 = server render / hydration: show the placeholder so markup matches, then the real data.
  return v === -1 ? server : select();
}

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

// --- History -------------------------------------------------------------------------------

export const listScans = (): Scan[] => read<Scan[]>(KEYS.scans, []);

/** Records a finished check (called by the check pages). Returns the stored entry. */
export function recordCheck(a: Assessment): Scan {
  const scan: Scan = {
    id: uid(),
    input_kind: a.input_kind,
    context: a.context,
    classification: a.classification,
    subject_label: a.input_kind === "url" || a.input_kind === "qr" ? (a.subject.registrable_domain ?? "").slice(0, 120) : "",
    created_at: new Date().toISOString(),
    report_id: null,
  };
  write(KEYS.scans, [scan, ...listScans()].slice(0, MAX_SCANS));
  return scan;
}

export function deleteScan(id: string) {
  write(KEYS.scans, listScans().filter((s) => s.id !== id));
}

/** Erase history; checks kept as saved reports stay. Returns how many were erased. */
export function clearHistory(): number {
  const all = listScans();
  const keep = all.filter((s) => s.report_id);
  write(KEYS.scans, keep);
  return all.length - keep.length;
}

// --- Saved reports -------------------------------------------------------------------------

export const listReports = (): Report[] => read<Report[]>(KEYS.reports, []);
export const getReport = (id: string): Report | undefined => listReports().find((r) => r.id === id);

export function saveReport(a: Assessment, scanId: string, title: string): Report {
  const existing = listReports().find((r) => r.scan_id === scanId);
  if (existing) return existing;
  const report: Report = { id: uid(), scan_id: scanId, title: title.slice(0, 120), classification: a.classification, input_kind: a.input_kind, created_at: new Date().toISOString(), assessment: a };
  write(KEYS.reports, [report, ...listReports()].slice(0, MAX_REPORTS));
  write(KEYS.scans, listScans().map((s) => (s.id === scanId ? { ...s, report_id: report.id } : s)));
  return report;
}

export function deleteReport(id: string) {
  write(KEYS.reports, listReports().filter((r) => r.id !== id));
  write(KEYS.scans, listScans().map((s) => (s.report_id === id ? { ...s, report_id: null } : s)));
}

// --- Profile & preferences -----------------------------------------------------------------

export const getProfile = (): Profile => read<Profile>(KEYS.profile, { display_name: null, avatar: null });
export function setProfile(patch: Partial<Profile>): Profile {
  const next = { ...getProfile(), ...patch };
  write(KEYS.profile, next);
  return next;
}
export const getPrefs = (): Prefs => read<Prefs>(KEYS.prefs, { notify_in_app: true });
export function setPrefs(patch: Partial<Prefs>): Prefs {
  const next = { ...getPrefs(), ...patch };
  write(KEYS.prefs, next);
  return next;
}

// --- Numbers for the dashboard (same rules the server used) --------------------------------

const RISK_GROUP: Record<Classification, keyof Omit<DayCount, "date">> = {
  critical: "danger", high: "danger", medium: "caution", low: "caution", no_known_threat: "clear", unable_to_verify: "unknown",
}; // prettier-ignore

/** IST calendar day of a timestamp, as YYYY-MM-DD. */
function istDay(iso: string | number): string {
  return new Date(new Date(iso).getTime() + 5.5 * 3600_000).toISOString().slice(0, 10);
}

export function activity(days = 30) {
  const now = Date.now();
  const since = now - days * 86400_000;
  const scans = listScans().filter((s) => Date.parse(s.created_at) >= since);
  const byDay = new Map<string, DayCount>();
  for (let i = days - 1; i >= 0; i--) {
    const d = istDay(now - i * 86400_000);
    byDay.set(d, { date: d, danger: 0, caution: 0, clear: 0, unknown: 0 });
  }
  const by_kind: Record<string, number> = { url: 0, message: 0, qr: 0, call: 0 };
  for (const s of scans) {
    const row = byDay.get(istDay(s.created_at));
    if (row) row[RISK_GROUP[s.classification]]++;
    by_kind[s.input_kind] = (by_kind[s.input_kind] ?? 0) + 1;
  }
  const alerts = listScans()
    .filter((s) => (s.classification === "critical" || s.classification === "high") && Date.parse(s.created_at) >= now - 90 * 86400_000)
    .slice(0, 20);
  return { days: [...byDay.values()], by_kind, alerts };
}

export function overview() {
  const since = Date.now() - 30 * 86400_000;
  const scans_30d: Partial<Record<Classification, number>> = {};
  for (const s of listScans()) if (Date.parse(s.created_at) >= since) scans_30d[s.classification] = (scans_30d[s.classification] ?? 0) + 1;
  return { scans_30d, recent_scans: listScans().slice(0, 10), saved_reports: listReports().length };
}

// --- Export / erase -------------------------------------------------------------------------

/** All personal data on this device, for "Download my data". */
export function exportAll(): string {
  const extra: Record<string, unknown> = {};
  try {
    for (const k of ["cv.learn.progress.v1", "cv.checkup.result"]) {
      const v = localStorage.getItem(k);
      if (v) extra[k] = JSON.parse(v) as unknown;
    }
  } catch {
    /* ignore */
  }
  return JSON.stringify({ exported_at: new Date().toISOString(), history: listScans(), saved_reports: listReports(), profile: getProfile(), preferences: getPrefs(), ...extra }, null, 2);
}

/** Every key ChakraView keeps in this browser (never credentials). */
export const DEVICE_KEYS = [...Object.values(KEYS), "cv.theme", "cv.senior", "cv.sidebar.open", "cv.checkup.result", "cv.notif.seen", "cv.learn.progress.v1", "cv.intro.seen", "cv.tour.v1"];

export function eraseAll() {
  try {
    DEVICE_KEYS.forEach((k) => localStorage.removeItem(k));
  } catch {
    /* blocked */
  }
  cache.clear();
  version++;
  listeners.forEach((l) => l());
}
