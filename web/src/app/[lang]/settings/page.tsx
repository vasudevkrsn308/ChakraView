import type { Metadata } from "next";
import { dictOf } from "@/i18n/server";
import { PageShell } from "@/components/site/page-shell";
import { RequireAuth } from "@/features/auth/require-auth";
import { Settings } from "@/features/dashboard/settings";

export async function generateMetadata({ params }: PageProps<"/[lang]/settings">): Promise<Metadata> {
  return { title: (await dictOf(params)).settings.metaTitle, robots: { index: false } };
}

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
