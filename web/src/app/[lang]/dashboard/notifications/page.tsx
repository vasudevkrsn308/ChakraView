import type { Metadata } from "next";
import { AppShell } from "@/components/app/app-shell";
import { workspaceFor } from "@/content/workspace";
import { NotificationsPage } from "@/features/notifications/notifications-page";
import { isLang } from "@/i18n/config";

export async function generateMetadata({ params }: PageProps<"/[lang]/dashboard/notifications">): Promise<Metadata> {
  const { lang } = await params;
  return { title: workspaceFor(isLang(lang) ? lang : "en").notif.title, robots: { index: false } };
}

export default function Page() {
  return (
    <AppShell>
      <NotificationsPage />
    </AppShell>
  );
}
