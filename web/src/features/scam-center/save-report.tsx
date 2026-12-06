"use client";

import { useDict } from "@/components/i18n/use-dict";
import { useToast } from "@/components/ui/toast";
import { BookmarkPlus, Check } from "lucide-react";
import Link from "@/components/i18n/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ApiError, apiPost } from "@/lib/api/client";
import { useAuth } from "@/features/auth/session";

/** Save a just-run result. The server uses its own held copy; the client never uploads it. */
export function SaveReport({ scanId }: { scanId: string }) {
  const auth = useAuth();
  const t = useDict().save;
  const toast = useToast();
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [reportId, setReportId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (auth.status === "loading") return null;
  if (auth.status === "signed_out") {
    return (
      <p className="text-sm text-ink-700">
        <Link href="/login?next=/check" className="font-medium text-brand underline underline-offset-2">
          {t.signIn}
        </Link>{" "}
        {t.signInRest}
      </p>
    );
  }

  const save = async () => {
    setState("saving");
    setError(null);
    try {
      const r = await apiPost<{ id: string }>("/reports", { scan_id: scanId });
      setReportId(r.id);
      setState("saved");
      toast({ kind: "success", title: t.saved });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : t.failed);
      setState("idle");
    }
  };

  return (
    <div className="flex flex-col gap-2" aria-live="polite">
      {state === "saved" && reportId ? (
        <p className="inline-flex flex-wrap items-center gap-2 text-ink-900">
          <Check aria-hidden="true" className="size-5 text-risk-none" /> {t.saved}
          <Link href={`/dashboard/report?id=${reportId}`} className="font-medium text-brand underline underline-offset-2">
            {t.view}
          </Link>
        </p>
      ) : (
        <Button variant="secondary" onClick={save} loading={state === "saving"} className="w-fit">
          <BookmarkPlus aria-hidden="true" className="size-4" /> {t.save}
        </Button>
      )}
      {error && <p className="text-sm text-risk-critical">{error}</p>}
    </div>
  );
}
