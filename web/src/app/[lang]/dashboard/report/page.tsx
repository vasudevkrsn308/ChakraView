import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/site/page-shell";
import { Skeleton } from "@/components/ui/states";
import { RequireAuth } from "@/features/auth/require-auth";
import { ReportView } from "@/features/dashboard/report-view";

export const metadata: Metadata = { title: "Saved report", robots: { index: false } };

export default function SavedReportPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] py-10 sm:py-14">
        <RequireAuth>
          <Suspense fallback={<Skeleton className="h-96 w-full" />}>
            <ReportView />
          </Suspense>
        </RequireAuth>
      </div>
    </PageShell>
  );
}
