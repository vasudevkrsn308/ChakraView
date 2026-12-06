import type { Metadata } from "next";
import { AppShell } from "@/components/app/app-shell";
import { statsFor } from "@/content/stats";
import { Stats } from "@/features/dashboard/stats";
import { isLang } from "@/i18n/config";

export async function generateMetadata({ params }: PageProps<"/[lang]/dashboard/stats">): Promise<Metadata> {
  const { lang } = await params;
  return { title: statsFor(isLang(lang) ? lang : "en").title, robots: { index: false } };
}

export default function StatsPage() {
  return (
    <AppShell>
      <Stats />
    </AppShell>
  );
}
