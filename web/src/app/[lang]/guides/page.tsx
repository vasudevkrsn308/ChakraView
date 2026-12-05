import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { PageIntro, PageShell } from "@/components/site/page-shell";
import { guidesFor } from "@/content/guides";
import { getDict } from "@/i18n/dict";
import { langOf } from "@/i18n/server";
import { GuideIcon } from "@/features/guides/guide-icon";

export async function generateMetadata({ params }: PageProps<"/[lang]/guides">): Promise<Metadata> {
  const t = getDict(await langOf(params)).guides;
  return { title: t.title, description: t.metaDescription };
}

export default async function GuidesPage({ params }: PageProps<"/[lang]/guides">) {
  const lang = await langOf(params);
  const t = getDict(lang).guides;
  return (
    <PageShell>
      <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-10 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow={t.eyebrow} title={t.title}>
          {t.intro}
        </PageIntro>
        <ul className="grid gap-4 md:grid-cols-2">
          {guidesFor(lang).map((g) => (
            <li key={g.slug}>
              <Link
                href={`/guides/${g.slug}`}
                className="flex h-full gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-6 transition-colors hover:border-ink-700"
              >
                <GuideIcon icon={g.icon} className="mt-0.5 size-7 shrink-0 text-brand" />
                <span className="flex flex-1 flex-col gap-1">
                  <span className="text-sm font-medium text-ink-500">{g.eyebrow}</span>
                  <span className="text-lg font-medium text-ink-900">{g.title}</span>
                  <span className="text-ink-700">{g.short}</span>
                </span>
                <ArrowRight aria-hidden="true" className="mt-1 size-5 shrink-0 text-ink-500" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </PageShell>
  );
}
