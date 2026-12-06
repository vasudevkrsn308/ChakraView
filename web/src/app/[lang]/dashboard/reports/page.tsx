import type { Metadata } from "next";
import { AppShell } from "@/components/app/app-shell";
import { workspaceFor } from "@/content/workspace";
import { SavedReports } from "@/features/workspace/workspace";
import { isLang } from "@/i18n/config";

export async function generateMetadata({ params }: PageProps<"/[lang]/dashboard/reports">): Promise<Metadata> {
  const { lang } = await params;
  return { title: workspaceFor(isLang(lang) ? lang : "en").ws.tabs.reports, robots: { index: false } };
}

export default function Page() {
  return (
    <AppShell>
      <SavedReports />
    </AppShell>
  );
}
