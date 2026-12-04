import { ArrowLeft, ArrowRight, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/site/page-shell";
import { getGuide, GUIDES } from "@/content/guides";
import { GuideIcon } from "@/features/guides/guide-icon";
import { SeniorToggle } from "@/features/a11y/senior-mode";
import { ShareButton } from "@/features/guides/share-button";

// Prerendered from GUIDES; unknown slugs must stay real 404s (see MEMORY.md, Next.js notes).
export const instant = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const g = getGuide((await params).slug);
  return g ? { title: g.title, description: g.short } : { title: "Guide not found" };
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();
  // Continuous numbering across sections (computed up front, not mutated during render).
  const offsets = guide.sections.map((_, i) => guide.sections.slice(0, i).reduce((t, sec) => t + sec.rules.length, 0));

  return (
    <PageShell>
      <article className="mx-auto flex max-w-[var(--content-max)] flex-col gap-10 px-[var(--gutter)] py-10 sm:py-14">
        <Link href="/guides" className="inline-flex w-fit items-center gap-1 text-sm font-medium text-ink-700 hover:text-ink-900">
          <ArrowLeft aria-hidden="true" className="size-4" /> All guides
        </Link>
        <header className="flex max-w-[var(--reading-max)] flex-col gap-3">
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.06em] text-brand uppercase">
            <GuideIcon icon={guide.icon} className="size-4" /> {guide.eyebrow}
          </p>
          <h1 tabIndex={-1} className="text-3xl font-semibold text-ink-900 outline-none sm:text-[2.5rem] sm:leading-tight">
            {guide.title}
          </h1>
          <p className="text-lg text-ink-700">{guide.intro}</p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <ShareButton title={guide.title} />
            {guide.slug === "seniors" && <SeniorToggle variant="full" />}
            <span className="text-sm text-ink-500">Reviewed {guide.reviewedOn}</span>
          </div>
        </header>

        {guide.sections.map((section, si) => (
          <section key={section.title} aria-labelledby={`s-${section.title}`} className="flex flex-col gap-4">
            <h2 id={`s-${section.title}`} className="text-2xl font-semibold text-ink-900">
              {section.title}
            </h2>
            <ol className="grid gap-4 md:grid-cols-2">
              {section.rules.map((r, ri) => {
                const n = (offsets[si] ?? 0) + ri + 1;
                const numbered = !/^\d+\./.test(r.title);
                return (
                  <li key={r.title} className="flex gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-5">
                    {numbered && (
                      <span
                        aria-hidden="true"
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-ink-900 font-semibold text-[var(--surface)] tabular-nums"
                      >
                        {n}
                      </span>
                    )}
                    <span className="flex flex-col gap-1">
                      <span className="font-semibold text-ink-900">{r.title}</span>
                      <span className="text-ink-700">{r.body}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}

        <section aria-labelledby="scammed-h" className="flex flex-col gap-4 rounded-[var(--radius-card)] bg-indigo p-6 text-[var(--on-indigo)]">
          <h2 id="scammed-h" className="text-xl font-semibold">
            Already lost money or shared details?
          </h2>
          <ol className="flex list-decimal flex-col gap-1.5 pl-5 opacity-95">
            {guide.ifScammed.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-3">
            <a href="tel:1930" className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] bg-[var(--on-indigo)] px-5 font-semibold text-indigo">
              <Phone aria-hidden="true" className="size-4" /> Call 1930
            </a>
            <Link href="/help" className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-[var(--on-indigo)] px-5 font-semibold">
              Step-by-step help <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <p className="text-sm opacity-75">Official helpline and portal · verified 4 Dec 2026</p>
        </section>

        <nav aria-label="Related" className="flex flex-col gap-3 sm:flex-row">
          {guide.related.map((r) => (
            <Link
              key={r.href}
              href={r.href}
              className="flex flex-1 items-center justify-between gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5 font-medium text-ink-900 hover:border-ink-700"
            >
              {r.label} <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </Link>
          ))}
        </nav>
      </article>
    </PageShell>
  );
}
