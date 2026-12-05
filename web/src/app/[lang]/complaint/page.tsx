import type { Metadata } from "next";
import { PageIntro, PageShell } from "@/components/site/page-shell";
import { ComplaintAssistant } from "@/features/complaint/complaint-assistant";
import { dictOf } from "@/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[lang]/complaint">): Promise<Metadata> {
  const t = (await dictOf(params)).complaint;
  return { title: t.metaTitle, description: t.metaDescription };
}

export default async function ComplaintPage({ params }: PageProps<"/[lang]/complaint">) {
  const t = (await dictOf(params)).complaint;
  return (
    <PageShell>
      <div className="mx-auto flex max-w-[var(--reading-max)] flex-col gap-8 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow={t.eyebrow} title={t.title}>
          {t.intro}
        </PageIntro>
        <ComplaintAssistant />
      </div>
    </PageShell>
  );
}
