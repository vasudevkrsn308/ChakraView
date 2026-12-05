import { ArrowRight, ClipboardList, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { PageIntro, PageShell } from "@/components/site/page-shell";
import { scenariosFor } from "@/content/help";
import { getDict } from "@/i18n/dict";
import { langOf } from "@/i18n/server";

function Steps({ title, items, tone }: { title: string; items: string[]; tone: "now" | "day" | "keep" }) {
  return (
    <div className="flex flex-col gap-2">
      <h3
        className={
          tone === "now"
            ? "text-sm font-medium text-risk-high"
            : "text-sm font-medium text-ink-500"
        }
      >
        {title}
      </h3>
      <ol className={tone === "keep" ? "flex list-disc flex-col gap-1.5 pl-5 text-ink-700" : "flex flex-col gap-2"}>
        {items.map((s, i) =>
          tone === "keep" ? (
            <li key={s}>{s}</li>
          ) : (
            <li key={s} className="flex gap-3 text-ink-900">
              <span
                aria-hidden="true"
                className={
                  tone === "now"
                    ? "mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-ink-900 text-sm font-medium text-[var(--surface)] tabular-nums"
                    : "mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-paper-sunken text-sm font-medium text-ink-700 tabular-nums"
                }
              >
                {i + 1}
              </span>
              <span>{s}</span>
            </li>
          ),
        )}
      </ol>
    </div>
  );
}

export async function generateMetadata({ params }: PageProps<"/[lang]/help">): Promise<Metadata> {
  const t = getDict(await langOf(params)).helpPage;
  return { title: t.metaTitle, description: t.metaDescription };
}

export default async function HelpPage({ params }: PageProps<"/[lang]/help">) {
  const lang = await langOf(params);
  const t = getDict(lang).helpPage;
  const SCENARIOS = scenariosFor(lang);
  return (
    <PageShell>
      <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-10 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow={t.eyebrow} title={t.title}>
          {t.intro}
        </PageIntro>

        <section
          aria-label={t.contactsLabel}
          className="flex flex-col gap-4 rounded-[var(--radius-card)] bg-indigo p-6 text-[var(--on-indigo)] sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex flex-col gap-1">
            <p className="text-lg font-medium">{t.lostMoney}</p>
            <p className="opacity-90">
              {t.callHelpline}
            </p>
            <p className="text-sm opacity-75">{t.verified}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="tel:1930"
              className="inline-flex h-12 items-center gap-2 rounded-[var(--radius-control)] bg-[var(--on-indigo)] px-5 text-lg font-medium text-indigo"
            >
              <Phone aria-hidden="true" className="size-5" /> {t.call1930}
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center rounded-[var(--radius-control)] border border-[var(--on-indigo)] px-5 font-medium"
            >
              cybercrime.gov.in
            </a>
          </div>
        </section>

        <Link
          href="/complaint"
          className="flex flex-col gap-2 rounded-[var(--radius-card)] border border-line bg-surface p-5 hover:border-ink-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="flex items-start gap-3">
            <ClipboardList aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-brand" strokeWidth={1.75} />
            <span className="flex flex-col">
              <span className="font-medium text-ink-900">{t.prepareTitle}</span>
              <span className="text-ink-700">{t.prepareBody}</span>
            </span>
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-brand">
            {t.start} <ArrowRight aria-hidden="true" className="size-4" />
          </span>
        </Link>

        <nav aria-label={t.whatHappened} className="flex flex-col gap-3">
          <h2 className="text-xl font-medium text-ink-900">{t.whatHappened}</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {SCENARIOS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="flex min-h-14 items-center rounded-[var(--radius-card)] border border-line bg-surface px-4 py-3 font-medium text-ink-900 hover:border-ink-700"
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-6">
          {SCENARIOS.map((s) => (
            <section
              key={s.id}
              id={s.id}
              aria-labelledby={`${s.id}-h`}
              className="flex scroll-mt-6 flex-col gap-5 rounded-[var(--radius-card)] border border-line bg-surface p-6"
            >
              <h2 id={`${s.id}-h`} className="text-xl font-medium text-ink-900">
                {s.title}
              </h2>
              <Steps title={t.now} items={s.now} tone="now" />
              <Steps title={t.day} items={s.day} tone="day" />
              <Steps title={t.keep} items={s.keep} tone="keep" />
            </section>
          ))}
        </div>

        <p className="max-w-[var(--reading-max)] text-sm text-ink-500">
          {t.disclaimer}{" "}
          <Link href="/check" className="text-brand underline underline-offset-2">
            {t.checkFirst}
          </Link>
          .
        </p>
      </div>
    </PageShell>
  );
}
