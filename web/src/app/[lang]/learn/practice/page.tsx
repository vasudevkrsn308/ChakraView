import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { PageIntro, PageShell } from "@/components/site/page-shell";
import { practiceFor } from "@/content/practice";
import { getDict } from "@/i18n/dict";
import { langOf } from "@/i18n/server";
import { PracticeGame } from "@/features/learn/practice-game";

export async function generateMetadata({ params }: PageProps<"/[lang]/learn/practice">): Promise<Metadata> {
  const t = getDict(await langOf(params)).learn;
  return { title: t.practiceMetaTitle, description: t.practiceMetaDescription };
}

export default async function PracticePage({ params }: PageProps<"/[lang]/learn/practice">) {
  const lang = await langOf(params);
  const t = getDict(lang).learn;
  return (
    <PageShell>
      <div className="mx-auto flex max-w-[var(--reading-max)] flex-col gap-8 px-[var(--gutter)] py-10 sm:py-14">
        <Link href="/learn" className="inline-flex w-fit items-center gap-1 text-sm font-medium text-ink-700 hover:text-ink-900">
          <ArrowLeft aria-hidden="true" className="size-4" /> {t.backLearn}
        </Link>
        <PageIntro eyebrow={t.practiceEyebrow} title={t.practiceTitle}>
          {t.practiceIntro}
        </PageIntro>
        <PracticeGame items={practiceFor(lang)} />
      </div>
    </PageShell>
  );
}
