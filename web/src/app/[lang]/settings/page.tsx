import type { Metadata } from "next";
import { dictOf } from "@/i18n/server";
import { AppShell } from "@/components/app/app-shell";
import { Settings } from "@/features/dashboard/settings";

export async function generateMetadata({ params }: PageProps<"/[lang]/settings">): Promise<Metadata> {
  return { title: (await dictOf(params)).settings.metaTitle, robots: { index: false } };
}

export default function SettingsPage() {
  return (
    <AppShell>
      <div className="max-w-[var(--reading-max)]">
        <Settings />
      </div>
    </AppShell>
  );
}
