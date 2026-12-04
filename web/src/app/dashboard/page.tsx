import type { Metadata } from "next";
import { PageShell } from "@/components/site/page-shell";
import { RequireAuth } from "@/features/auth/require-auth";
import { Dashboard } from "@/features/dashboard/dashboard";

export const metadata: Metadata = { title: "My dashboard", robots: { index: false } };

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
