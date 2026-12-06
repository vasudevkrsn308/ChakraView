import type { Metadata } from "next";
import { AppShell } from "@/components/app/app-shell";
import { workspaceFor } from "@/content/workspace";
import { Workspace } from "@/features/workspace/workspace";
import { isLang } from "@/i18n/config";

export async function generateMetadata({ params }: PageProps<"/[lang]/dashboard/workspace">): Promise<Metadata> {
  const { lang } = await params;
  return { title: workspaceFor(isLang(lang) ? lang : "en").ws.title, robots: { index: false } };
}

export default function Page() {
  return (
    <AppShell>
      <Workspace />
    </AppShell>
  );
}
