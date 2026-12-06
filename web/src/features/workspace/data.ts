"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/components/i18n/lang-context";
import { CHECKUP_GROUPS, CHECKUP_RESULT_KEY, groupNamesFor, type CheckupResult } from "@/content/checkup";
import { workspaceFor } from "@/content/workspace";
import { useAuth } from "@/features/auth/session";
import type { Classification } from "@/lib/api/assessment";
import { apiGet } from "@/lib/api/client";
import { localePath } from "@/i18n/config";

export type Scan = { id: string; input_kind: string; classification: Classification; subject_label: string; created_at: string; report_id: string | null };
export type Report = { id: string; scan_id: string; title: string; classification: Classification; input_kind: string; created_at: string };
export type Task = { id: string; title: string; why: string; href: string; done: boolean };

/** Higher = riskier, for "highest risk first". */
export const RISK_ORDER: Record<Classification, number> = { critical: 5, high: 4, medium: 3, low: 2, unable_to_verify: 1, no_known_threat: 0 };
export function riskGroup(c: Classification): "risky" | "clear" | "unsure" {
  if (c === "critical" || c === "high") return "risky";
  if (c === "no_known_threat") return "clear";
  return "unsure";
}

/**
 * Everything the workspace shows, from the user's own records: checks, saved reports, and
 * safety to-dos worked out from them (owner decision: tasks = real safety steps, no demo data).
 */
export function useWorkspaceData() {
  const lang = useLang();
  const t = workspaceFor(lang).ws.tasks;
  const auth = useAuth();
  const [scans, setScans] = useState<Scan[] | null>(null);
  const [reports, setReports] = useState<Report[] | null>(null);
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (auth.status !== "signed_in") return;
    const ac = new AbortController();
    type Progress = { lesson_id: string; status: string };
    type IndexItem = { kind: "guide" | "lesson"; title: string; href: string };
    Promise.all([
      apiGet<Scan[]>("/scans?limit=100", ac.signal),
      apiGet<Report[]>("/reports", ac.signal),
      apiGet<Progress[]>("/learning/progress", ac.signal),
      fetch(localePath(lang, "/search-index"), { signal: ac.signal }).then((r) => r.json() as Promise<IndexItem[]>),
    ])
      .then(([s, r, progress, index]) => {
        setScans(s);
        setReports(r);
        let habits: CheckupResult | null = null;
        try {
          const raw = localStorage.getItem(CHECKUP_RESULT_KEY);
          habits = raw ? (JSON.parse(raw) as CheckupResult) : null;
        } catch {
          habits = null;
        }
        const names = groupNamesFor(lang);
        const doneLessons = new Set(progress.filter((p) => p.status === "completed").map((p) => p.lesson_id));
        const saved = new Set(r.map((x) => x.scan_id));
        const out: Task[] = [
          { id: "first", title: t.first, why: t.firstWhy, href: "/check", done: s.length > 0 },
          { id: "verify", title: t.verify, why: t.verifyWhy, href: "/settings#security", done: Boolean(auth.user?.email_verified) },
          { id: "checkup", title: t.checkup, why: t.checkupWhy, href: "/checkup", done: habits !== null },
          ...(habits
            ? CHECKUP_GROUPS.filter((g) => (habits.groups[g] ?? 0) < 60).map((g) => ({ id: `weak-${g}`, title: t.weak(names[g]), why: t.weakWhy, href: "/checkup", done: false }))
            : []),
          ...s
            .filter((x) => riskGroup(x.classification) === "risky" && !saved.has(x.id))
            .slice(0, 3)
            .map((x) => ({ id: `save-${x.id}`, title: t.save(x.subject_label), why: t.saveWhy, href: "/dashboard/history", done: false })),
          ...index
            .filter((i) => i.kind === "lesson")
            .map((i) => {
              const slug = i.href.split("/").pop() ?? "";
              return { id: `lesson-${slug}`, title: t.lesson(i.title), why: t.lessonWhy, href: i.href, done: doneLessons.has(slug) };
            }),
        ];
        setTasks(out);
      })
      .catch((e: unknown) => {
        if (!(e instanceof DOMException)) setFailed(true);
      });
    return () => ac.abort();
  }, [auth.status, auth.user?.email_verified, lang, t]);

  return { scans, setScans, reports, setReports, tasks, failed };
}
