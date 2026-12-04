import { ArrowLeft, ArrowRight, Target } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/site/page-shell";
import { Badge } from "@/components/ui/badge";
import { getLesson, LESSONS } from "@/content/lessons";
import { Quiz } from "@/features/learn/quiz";

// Lessons are prerendered via generateStaticParams. Opt out of instant-navigation validation
// (a loading.tsx boundary would make unknown slugs stream a 200 instead of a real 404).
export const instant = false;

export function generateStaticParams() {
  return LESSONS.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[slug]">): Promise<Metadata> {
  const lesson = getLesson((await params).slug);
  return lesson ? { title: lesson.title, description: lesson.summary } : { title: "Lesson not found" };
}

export default async function LessonPage({ params }: PageProps<"/learn/[slug]">) {
  const { slug } = await params;
  const lesson = getLesson(slug);
  if (!lesson) notFound();
  const i = LESSONS.indexOf(lesson);
  const next = LESSONS[i + 1];

  return (
    <PageShell>
      <article className="mx-auto flex max-w-[var(--reading-max)] flex-col gap-8 px-[var(--gutter)] py-10 sm:py-14">
        <Link href="/learn" className="inline-flex w-fit items-center gap-1 text-sm font-medium text-ink-700 hover:text-ink-900">
          <ArrowLeft aria-hidden="true" className="size-4" /> All lessons
        </Link>
        <header className="flex flex-col gap-3">
          <span className="flex flex-wrap items-center gap-2">
            <Badge>{lesson.level}</Badge>
            <span className="text-sm text-ink-500">
              {lesson.category} · {lesson.minutes} min read
            </span>
          </span>
          <h1 tabIndex={-1} className="text-3xl font-semibold text-ink-900 outline-none sm:text-[2.5rem] sm:leading-tight">
            {lesson.title}
          </h1>
          <p className="flex items-start gap-2 rounded-[var(--radius-card)] bg-paper-sunken p-4 text-ink-900">
            <Target aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand" />
            <span>
              <strong>You&apos;ll learn to:</strong> {lesson.objective.charAt(0).toLowerCase() + lesson.objective.slice(1)}
            </span>
          </p>
        </header>

        {lesson.sections.map((s) => (
          <section key={s.heading} className="flex flex-col gap-3">
            <h2 className="text-xl font-semibold text-ink-900">{s.heading}</h2>
            {s.body.map((p) => (
              <p key={p} className="text-ink-700">
                {p}
              </p>
            ))}
          </section>
        ))}

        <section aria-labelledby="example-h" className="flex flex-col gap-3">
          <h2 id="example-h" className="text-xl font-semibold text-ink-900">
            See it in a real-style example
          </h2>
          <figure className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5">
            <figcaption className="text-xs font-semibold tracking-[0.06em] text-ink-500 uppercase">
              {lesson.example.label}: not a real message
            </figcaption>
            <blockquote className="rounded-[var(--radius-control)] bg-paper-sunken p-4 font-mono text-sm break-words text-ink-900">
              {lesson.example.message}
            </blockquote>
            <p className="font-medium text-ink-900">Warning signs:</p>
            <ul className="flex list-disc flex-col gap-1 pl-5 text-ink-700">
              {lesson.example.signs.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </figure>
        </section>

        <section aria-labelledby="takeaway-h" className="flex flex-col gap-3 border-l-2 border-brand pl-5">
          <h2 id="takeaway-h" className="text-xl font-semibold text-ink-900">
            Remember
          </h2>
          <ul className="flex flex-col gap-1.5 text-ink-900">
            {lesson.takeaway.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="quiz-h" className="flex flex-col gap-3">
          <h2 id="quiz-h" className="text-xl font-semibold text-ink-900">
            Quick check
          </h2>
          <Quiz slug={lesson.slug} questions={lesson.quiz} />
        </section>

        <nav aria-label="Next" className="flex flex-wrap justify-between gap-3 border-t border-line pt-6">
          <Link href="/learn/practice" className="font-medium text-brand underline-offset-2 hover:underline">
            Try the practice game
          </Link>
          {next && (
            <Link href={`/learn/${next.slug}`} className="inline-flex items-center gap-1 font-medium text-ink-900 hover:underline">
              Next: {next.title} <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          )}
        </nav>
      </article>
    </PageShell>
  );
}
