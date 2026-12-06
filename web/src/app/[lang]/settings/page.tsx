import type { Metadata } from "next";
import { langOf } from "@/i18n/server";
import { workspaceFor } from "@/content/workspace";
import { AppShell } from "@/components/app/app-shell";
import { Settings } from "@/features/dashboard/settings";

export async function generateMetadata({ params }: PageProps<"/[lang]/settings">): Promise<Metadata> {
  return { title: workspaceFor(await langOf(params)).set.title, robots: { index: false } };
}

export default function SettingsPage() {
  return (
    <AppShell>
      <Settings />
    </AppShell>
  );
}
