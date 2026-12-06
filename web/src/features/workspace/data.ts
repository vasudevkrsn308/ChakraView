"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/components/i18n/lang-context";
import { CHECKUP_GROUPS, CHECKUP_RESULT_KEY, groupNamesFor, type CheckupResult } from "@/content/checkup";
import { workspaceFor } from "@/content/workspace";
import { useProgress } from "@/features/learn/progress";
import type { Classification } from "@/lib/api/assessment";
import { listReports, listScans, useDeviceStore, type Report, type Scan } from "@/lib/device-store";
import { localePath } from "@/i18n/config";

export type { Report, Scan };
export type Task = { id: string; title: string; why: string; href: string; done: boolean };

/** Higher = riskier, for "highest risk first". */
export const RISK_ORDER: Record<Classification, number> = { critical: 5, high: 4, medium: 3, low: 2, unable_to_verify: 1, no_known_threat: 0 };
export function riskGroup(c: Classification): "risky" | "clear" | "unsure" {
  if (c === "critical" || c === "high") return "risky";
  if (c === "no_known_threat") return "clear";
  return "unsure";
}

type IndexItem = { kind: "guide" | "lesson"; title: string; href: string };

/**
 * Everything the workspace shows, from this device: checks, saved reports, and safety to-dos
 * worked out from them (owner decisions: tasks = real safety steps; no accounts).
 */
export function useWorkspaceData() {
  const lang = useLang();
  const t = workspaceFor(lang).ws.tasks;
  const scans = useDeviceStore(listScans, null as Scan[] | null);
  const reports = useDeviceStore(listReports, null as Report[] | null);
  const progress = useProgress();
  const [index, setIndex] = useState<IndexItem[] | null>(null);
  const [habits, setHabits] = useState<CheckupResult | null | undefined>(undefined);

  useEffect(() => {
    const ac = new AbortController();
    fetch(localePath(lang, "/search-index"), { signal: ac.signal })
      .then((r) => r.json() as Promise<IndexItem[]>)
      .then(setIndex)
      .catch(() => setIndex([]));
    try {
      const raw = localStorage.getItem(CHECKUP_RESULT_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHabits(raw ? (JSON.parse(raw) as CheckupResult) : null);
    } catch {
      setHabits(null);
    }
    return () => ac.abort();
  }, [lang]);

  let tasks: Task[] | null = null;
  if (scans && index && habits !== undefined) {
    const names = groupNamesFor(lang);
    tasks = [
      { id: "first", title: t.first, why: t.firstWhy, href: "/check", done: scans.length > 0 },
      { id: "checkup", title: t.checkup, why: t.checkupWhy, href: "/checkup", done: habits !== null },
      ...(habits ? CHECKUP_GROUPS.filter((g) => (habits.groups[g] ?? 0) < 60).map((g) => ({ id: `weak-${g}`, title: t.weak(names[g]), why: t.weakWhy, href: "/checkup", done: false })) : []),
      ...scans
        .filter((x) => riskGroup(x.classification) === "risky" && !x.report_id)
        .slice(0, 3)
        .map((x) => ({ id: `save-${x.id}`, title: t.save(x.subject_label || x.input_kind), why: t.saveWhy, href: "/dashboard/history", done: false })),
      ...index
        .filter((i) => i.kind === "lesson")
        .map((i) => {
          const slug = i.href.split("/").pop() ?? "";
          return { id: `lesson-${slug}`, title: t.lesson(i.title), why: t.lessonWhy, href: i.href, done: Boolean(progress[slug]?.completed) };
        }),
    ];
  }
  return { scans, reports, tasks, failed: false };
}
