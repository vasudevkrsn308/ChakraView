import type { Metadata } from "next";
import { dictOf } from "@/i18n/server";
import { PageShell } from "@/components/site/page-shell";
import { RequireAuth } from "@/features/auth/require-auth";
import { Dashboard } from "@/features/dashboard/dashboard";

export async function generateMetadata({ params }: PageProps<"/[lang]/dashboard">): Promise<Metadata> {
  return { title: (await dictOf(params)).dashboard.metaTitle, robots: { index: false } };
}

export default function DashboardPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] py-10 sm:py-14">
        <RequireAuth>
          <Dashboard />
        </RequireAuth>
      </div>
    </PageShell>
  );
}
