import type { Metadata } from "next";
import { dictOf } from "@/i18n/server";
import { AppShell } from "@/components/app/app-shell";
import { Dashboard } from "@/features/dashboard/dashboard";

export async function generateMetadata({ params }: PageProps<"/[lang]/dashboard">): Promise<Metadata> {
  return { title: (await dictOf(params)).dashboard.metaTitle, robots: { index: false } };
}

export default function DashboardPage() {
  return (
    <AppShell>
        <Dashboard />
    </AppShell>
  );
}
