import type { Metadata } from "next";
import { PageShell } from "@/components/site/page-shell";
import { RequireAuth } from "@/features/auth/require-auth";
import { Settings } from "@/features/dashboard/settings";

export const metadata: Metadata = { title: "Account & security", robots: { index: false } };

export default function SettingsPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-[var(--reading-max)] px-[var(--gutter)] py-10 sm:py-14">
        <RequireAuth>
          <Settings />
        </RequireAuth>
      </div>
    </PageShell>
  );
}
