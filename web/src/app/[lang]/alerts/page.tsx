import { ExternalLink, Phone } from "lucide-react";
import type { Metadata } from "next";
import { PageIntro, PageShell } from "@/components/site/page-shell";
import { alertGroups, VERIFIED_ON } from "@/content/alerts";
import { HTML_LANG } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { langOf } from "@/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[lang]/alerts">): Promise<Metadata> {
  const t = getDict(await langOf(params)).alertsPage;
  return { title: t.title, description: t.metaDescription };
}

export default async function AlertsPage({ params }: PageProps<"/[lang]/alerts">) {
  const lang = await langOf(params);
  const t = getDict(lang).alertsPage;
  const checked = new Date(VERIFIED_ON).toLocaleDateString(HTML_LANG[lang], { day: "numeric", month: "long", year: "numeric" });
  return (
    <PageShell>
      <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-12 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow={t.eyebrow} title={t.title}>
          {t.intro}
        </PageIntro>

        <a
          href="tel:1930"
          className="flex w-fit items-center gap-3 rounded-[var(--radius-card)] border border-line-strong bg-surface px-5 py-4 text-ink-900 transition-colors hover:border-ink-700"
        >
          <Phone aria-hidden="true" className="size-5 text-brand" />
          <span>
            <span className="font-medium">{t.call1930}</span>{" "}
            <span className="text-ink-700">{t.helpline}</span>
          </span>
        </a>

        {alertGroups(lang).map((group) => (
          <section key={group.title} aria-labelledby={`alerts-${group.title}`} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <h2 id={`alerts-${group.title}`} className="text-2xl font-medium text-ink-900">
                {group.title}
              </h2>
              <p className="text-ink-700">{group.intro}</p>
            </div>
            <ul className="grid gap-4 md:grid-cols-3">
              {group.sources.map((s) => (
                <li
                  key={s.id}
                  className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-6"
                >
                  <div className="flex flex-col gap-0.5">
                    <h3 className="text-lg font-medium text-ink-900">{s.name}</h3>
                    <p className="text-sm text-ink-500">{s.by}</p>
                  </div>
                  <p className="text-ink-700">{s.what}</p>
                  <p className="text-sm text-ink-700">
                    <span className="font-medium text-ink-900">{t.useWhen} </span>
                    {s.useWhen}
                  </p>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex w-fit items-center gap-1.5 font-medium text-brand underline-offset-2 hover:underline"
                  >
                    {s.linkLabel}
                    <ExternalLink aria-hidden="true" className="size-4" />
                    <span className="sr-only">{t.newTab}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <p className="text-sm text-ink-500">
          {t.footnote(checked)}
        </p>
      </div>
    </PageShell>
  );
}
