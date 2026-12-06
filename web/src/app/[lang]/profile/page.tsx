import type { Metadata } from "next";
import { AppShell } from "@/components/app/app-shell";
import { profileFor } from "@/content/profile";
import { ProfilePage } from "@/features/profile/profile-page";
import { isLang } from "@/i18n/config";

export async function generateMetadata({ params }: PageProps<"/[lang]/profile">): Promise<Metadata> {
  const { lang } = await params;
  return { title: profileFor(isLang(lang) ? lang : "en").title, robots: { index: false } };
}

export default function Page() {
  return (
    <AppShell>
      <ProfilePage />
    </AppShell>
  );
}
