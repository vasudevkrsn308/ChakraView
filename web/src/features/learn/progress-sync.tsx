"use client";

import { useEffect, useRef } from "react";
import { LESSONS } from "@/content/lessons";
import { apiGet, apiRequest } from "@/lib/api/client";
import { useAuth } from "@/features/auth/session";
import { readProgress, saveProgress } from "./progress";

type ServerProgress = { lesson_id: string; status: string; quiz_score: number | null };

/**
 * When someone signs in, merge device progress with their account (best score wins),
 * so lessons finished before creating an account aren't lost.
 */
export function ProgressSync() {
  const auth = useAuth();
  const synced = useRef<string | null>(null);

  useEffect(() => {
    if (auth.status !== "signed_in" || !auth.user || synced.current === auth.user.id) return;
    synced.current = auth.user.id;
    void (async () => {
      try {
        const server = await apiGet<ServerProgress[]>("/learning/progress");
        const local = readProgress();
        for (const lesson of LESSONS) {
          const total = lesson.quiz.length;
          const s = server.find((p) => p.lesson_id === lesson.slug);
          const l = local[lesson.slug];
          const serverScore = s?.status === "completed" && s.quiz_score != null ? Math.round((s.quiz_score / 100) * total) : null;
          if (serverScore != null && (!l?.completed || l.score < serverScore)) {
            saveProgress(lesson.slug, { completed: true, score: serverScore, total });
          }
          if (l?.completed && (serverScore == null || l.score > serverScore)) {
            await apiRequest("PUT", `/learning/progress/${lesson.slug}`, {
              status: "completed",
              quiz_score: Math.round((l.score / Math.max(1, l.total)) * 100),
            });
          }
        }
      } catch {
        synced.current = null; // try again next time
      }
    })();
  }, [auth.status, auth.user]);

  return null;
}
