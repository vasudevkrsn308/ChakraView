"use client";

import { useDict } from "@/components/i18n/use-dict";
import { useLocalePath } from "@/components/i18n/lang-context";
import { ArrowLeft, Trash2 } from "lucide-react";
import Link from "@/components/i18n/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Report } from "@/components/report/report";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ErrorState, Skeleton } from "@/components/ui/states";
import type { Assessment } from "@/lib/api/assessment";
import { ApiError, apiGet, apiRequest } from "@/lib/api/client";

type ReportOut = { id: string; title: string; created_at: string; assessment: Assessment };

export function ReportView() {
  const t = useDict().savedReport;
  const id = useSearchParams().get("id") ?? "";
  const router = useRouter();
  const lp = useLocalePath();
  const [report, setReport] = useState<ReportOut | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const ac = new AbortController();
    if (!/^[0-9a-f-]{36}$/i.test(id)) {
      queueMicrotask(() => setError(new ApiError("NOT_FOUND", t.notFoundBody, 404)));
      return;
    }
    apiGet<ReportOut>(`/reports/${id}`, ac.signal)
      .then(setReport)
      .catch((e: unknown) => {
        if (!(e instanceof DOMException)) setError(e instanceof ApiError ? e : new ApiError("INTERNAL", t.loadFailedBody, 0));
      });
    return () => ac.abort();
  }, [id, t.loadFailedBody, t.notFoundBody]);

  const remove = async () => {
    setDeleting(true);
    try {
      await apiRequest<void>("DELETE", `/reports/${id}`);
      router.replace(lp("/dashboard"));
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError("INTERNAL", t.deleteFailed, 0));
      setDeleting(false);
      setConfirm(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Link href="/dashboard" className="inline-flex w-fit items-center gap-1 text-sm font-medium text-ink-700 hover:text-ink-900">
        <ArrowLeft aria-hidden="true" className="size-4" /> {t.back}
      </Link>
      {error ? (
        <ErrorState
          title={error.status === 404 ? t.notFound : t.loadFailed}
          body={error.status === 404 ? t.notFoundBody : error.message}
          requestId={error.status === 404 ? undefined : error.requestId}
        />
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
