"use client";

import { useDict } from "@/components/i18n/use-dict";
import { useLocalePath } from "@/components/i18n/lang-context";
import { ArrowLeft, Trash2 } from "lucide-react";
import Link from "@/components/i18n/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Report } from "@/components/report/report";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ErrorState, Skeleton } from "@/components/ui/states";
import type { Assessment } from "@/lib/api/assessment";
import { deleteReport, getReport, useDeviceStore } from "@/lib/device-store";

type ReportOut = { id: string; title: string; created_at: string; assessment: Assessment };


export function ReportView() {
  const t = useDict().savedReport;
  const id = useSearchParams().get("id") ?? "";
  const router = useRouter();
  const lp = useLocalePath();
  // Reports live on this device (no accounts). undefined = still reading after hydration.
  const report = useDeviceStore(() => getReport(id) ?? null, undefined as ReportOut | null | undefined);
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const remove = () => {
    setDeleting(true);
    deleteReport(id);
    router.replace(lp("/dashboard/reports"));
  };

  return (
    <div className="flex flex-col gap-6">
      <Link href="/dashboard" className="inline-flex w-fit items-center gap-1 text-sm font-medium text-ink-700 hover:text-ink-900">
        <ArrowLeft aria-hidden="true" className="size-4" /> {t.back}
      </Link>
      {report === null ? (
        <ErrorState title={t.notFound} body={t.notFoundBody} />
      ) : !report ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h1 tabIndex={-1} className="text-2xl font-medium break-words text-ink-900 outline-none sm:text-3xl">
              {report.title}
            </h1>
            <Dialog
              open={confirm}
              onOpenChange={setConfirm}
              title={t.deleteTitle}
              description={t.deleteBody}
              trigger={
                <Button variant="secondary">
                  <Trash2 aria-hidden="true" className="size-4" /> {t.delete}
                </Button>
              }
            >
              <div className="flex flex-wrap gap-2">
                <Button variant="danger" loading={deleting} onClick={remove}>
                  {t.deleteConfirm}
                </Button>
                <Button variant="ghost" onClick={() => setConfirm(false)}>
                  {t.keep}
                </Button>
              </div>
            </Dialog>
          </div>
          <Report assessment={report.assessment} />
        </>
      )}
    </div>
  );
}
