import type { Metadata } from "next";
import { PageIntro, PageShell } from "@/components/site/page-shell";
import { PasswordGenerator, StrengthChecker } from "@/features/password/password-tools";
import { dictOf } from "@/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[lang]/tools/password">): Promise<Metadata> {
  const t = (await dictOf(params)).password;
  return { title: t.metaTitle, description: t.metaDescription };
}

export default async function PasswordPage({ params }: PageProps<"/[lang]/tools/password">) {
  const t = (await dictOf(params)).password;
  return (
    <PageShell>
      <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-10 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow={t.eyebrow} title={t.title}>
          {t.intro}
        </PageIntro>
        <div className="grid gap-6 lg:grid-cols-2">
          <StrengthChecker />
          <PasswordGenerator />
        </div>
        <section aria-labelledby="tips-h" className="flex flex-col gap-4">
          <h2 id="tips-h" className="text-2xl font-medium text-ink-900">
            {t.tipsTitle}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {t.tips.map(([title, body]) => (
              <li key={title} className="flex flex-col gap-1 border-l-2 border-brand pl-4">
                <span className="font-medium text-ink-900">{title}</span>
                <span className="text-ink-700">{body}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageShell>
  );
}
