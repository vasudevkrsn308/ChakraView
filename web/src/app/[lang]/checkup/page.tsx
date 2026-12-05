import type { Metadata } from "next";
import { PageIntro, PageShell } from "@/components/site/page-shell";
import { QUESTION_COUNT } from "@/content/checkup";
import { dictOf } from "@/i18n/server";
import { Checkup } from "@/features/checkup/checkup";

export async function generateMetadata({ params }: PageProps<"/[lang]/checkup">): Promise<Metadata> {
  const t = (await dictOf(params)).checkup;
  return { title: t.eyebrow, description: t.metaDescription(QUESTION_COUNT) };
}

export default async function CheckupPage({ params }: PageProps<"/[lang]/checkup">) {
  const t = (await dictOf(params)).checkup;
  return (
    <PageShell>
      <div className="mx-auto flex max-w-[var(--reading-max)] flex-col gap-10 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow={t.eyebrow} title={t.title}>
          {t.intro(QUESTION_COUNT)}
        </PageIntro>
        <Checkup />
      </div>
    </PageShell>
  );
}
