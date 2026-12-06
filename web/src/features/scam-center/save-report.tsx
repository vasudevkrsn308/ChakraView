"use client";

import { BookmarkPlus, Check } from "lucide-react";
import { useState } from "react";
import Link from "@/components/i18n/link";
import { useDict } from "@/components/i18n/use-dict";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import type { Assessment } from "@/lib/api/assessment";
import { saveReport } from "@/lib/device-store";
import { subjectText } from "@/lib/subject-text";

/** Save a just-run result as a report, on this device only (no accounts, owner 2026-12-06). */
export function SaveReport({ assessment, scanId }: { assessment: Assessment; scanId: string }) {
  const dict = useDict();
  const t = dict.save;
  const toast = useToast();
  const [reportId, setReportId] = useState<string | null>(null);

  const save = () => {
    const title = subjectText({ input_kind: assessment.input_kind, context: assessment.context, subject_label: assessment.subject.registrable_domain ?? "" }, dict);
    const r = saveReport(assessment, scanId, title);
    setReportId(r.id);
    toast({ kind: "success", title: t.saved });
  };

  return (
    <div className="flex flex-col gap-2" aria-live="polite">
      {reportId ? (
        <p className="inline-flex flex-wrap items-center gap-2 text-ink-900">
          <Check aria-hidden="true" className="size-5 text-risk-none" /> {t.saved}
          <Link href={`/dashboard/report?id=${reportId}`} className="font-medium text-brand underline underline-offset-2">
            {t.view}
          </Link>
        </p>
      ) : (
        <Button variant="secondary" onClick={save} className="w-fit">
          <BookmarkPlus aria-hidden="true" className="size-4" /> {t.save}
        </Button>
      )}
    </div>
  );
}
