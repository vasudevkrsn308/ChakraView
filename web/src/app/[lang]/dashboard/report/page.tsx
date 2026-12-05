import type { Metadata } from "next";
import { dictOf } from "@/i18n/server";
import { Suspense } from "react";
import { AppShell } from "@/components/app/app-shell";
import { Skeleton } from "@/components/ui/states";
import { ReportView } from "@/features/dashboard/report-view";

export async function generateMetadata({ params }: PageProps<"/[lang]/dashboard/report">): Promise<Metadata> {
  return { title: (await dictOf(params)).savedReport.metaTitle, robots: { index: false } };
}

export default function SavedReportPage() {
  return (
    <AppShell>
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <ReportView />
        </Suspense>
    </AppShell>
  );
}
