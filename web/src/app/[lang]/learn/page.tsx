import { ArrowRight, BookOpen, Gamepad2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { PageIntro, PageShell } from "@/components/site/page-shell";
import { Badge } from "@/components/ui/badge";
import { LESSONS } from "@/content/lessons";
import { ProgressBadge, ProgressSummary } from "@/features/learn/progress-badge";

export const metadata: Metadata = {
  title: "Learn",
  description: "Short lessons and a practice game to spot online scams.",
};

export default function LearnPage() {
  return (
    <PageShell>
      <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-10 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow="Learning Academy" title="Learn to spot scams">
          Short lessons with real-world (fictional) examples and a quick check at the end. No sign-up needed.
        </PageIntro>

        <Link
          href="/learn/practice"
          className="flex flex-col gap-4 rounded-[var(--radius-card)] bg-indigo p-6 text-[var(--on-indigo)] sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="flex items-start gap-4">
            <Gamepad2 aria-hidden="true" className="mt-0.5 size-7 shrink-0" strokeWidth={1.75} />
            <span className="flex flex-col gap-1">
              <span className="text-xl font-medium">Scam or genuine? Practice game</span>
              <span className="opacity-90">Look at 8 fictional messages and decide. Learn the warning signs as you go.</span>
            </span>
          </span>
          <span className="inline-flex items-center gap-1 font-medium">
            Start practising <ArrowRight aria-hidden="true" className="size-4" />
          </span>
        </Link>

        <Link
          href="/guides"
          className="flex items-center justify-between gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-5 hover:border-ink-700"
        >
          <span className="flex items-start gap-3">
            <BookOpen aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-brand" strokeWidth={1.75} />
            <span className="flex flex-col">
              <span className="font-medium text-ink-900">Safety guides</span>
              <span className="text-ink-700">UPI, banking, WhatsApp, online shopping, and golden rules for seniors.</span>
            </span>
          </span>
          <ArrowRight aria-hidden="true" className="size-5 shrink-0 text-ink-500" />
        </Link>

        <section aria-labelledby="lessons-h" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="lessons-h" className="text-2xl font-medium text-ink-900">
              Lessons
            </h2>
            <ProgressSummary total={LESSONS.length} />
          </div>
          <ul className="grid gap-4 md:grid-cols-2">
            {LESSONS.map((l) => (
              <li key={l.slug}>
                <Link
                  href={`/learn/${l.slug}`}
                  className="flex h-full flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-6 transition-colors hover:border-ink-700"
                >
                  <span className="flex flex-wrap items-center gap-2">
                    <Badge>{l.level}</Badge>
                    <span className="text-sm text-ink-500">
                      {l.category} · {l.minutes} min
                    </span>
                  </span>
                  <span className="text-lg font-medium text-ink-900">{l.title}</span>
                  <span className="text-ink-700">{l.summary}</span>
                  <span className="mt-auto flex items-center justify-between gap-3 pt-2">
                    <span className="inline-flex items-center gap-1 text-sm font-medium text-brand">
                      Start lesson <ArrowRight aria-hidden="true" className="size-3.5" />
                    </span>
                    <ProgressBadge slug={l.slug} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageShell>
  );
}
