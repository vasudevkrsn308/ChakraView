import type { Metadata } from "next";
import { AppShell } from "@/components/app/app-shell";
import { History } from "@/features/dashboard/history";
import { historyFor } from "@/content/history";
import { isLang } from "@/i18n/config";

export async function generateMetadata({ params }: PageProps<"/[lang]/dashboard/history">): Promise<Metadata> {
  const { lang } = await params;
  return { title: historyFor(isLang(lang) ? lang : "en").title, robots: { index: false } };
}

export default function HistoryPage() {
  return (
    <AppShell>
      <History />
    </AppShell>
  );
}
