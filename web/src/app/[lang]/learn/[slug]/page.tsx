import { ArrowLeft, ArrowRight, Target } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/site/page-shell";
import { Badge } from "@/components/ui/badge";
import { getLesson, lessonsFor } from "@/content/lessons";
import { getDict } from "@/i18n/dict";
import { langOf } from "@/i18n/server";
import { Quiz } from "@/features/learn/quiz";

// Lessons are prerendered via generateStaticParams. Opt out of instant-navigation validation
// (a loading.tsx boundary would make unknown slugs stream a 200 instead of a real 404).
export const instant = false;

export function generateStaticParams() {
  return lessonsFor("en").map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/learn/[slug]">): Promise<Metadata> {
  const lang = await langOf(params);
  const lesson = getLesson((await params).slug, lang);
  return lesson ? { title: lesson.title, description: lesson.summary } : { title: getDict(lang).learn.notFound };
}

export default async function LessonPage({ params }: PageProps<"/[lang]/learn/[slug]">) {
  const { slug } = await params;
  const lang = await langOf(params);
  const t = getDict(lang).learn;
  const LESSONS = lessonsFor(lang);
  const lesson = getLesson(slug, lang);
  if (!lesson) notFound();
  const i = LESSONS.indexOf(lesson);
  const next = LESSONS[i + 1];

  return (
    <PageShell>
      <article className="mx-auto flex max-w-[var(--reading-max)] flex-col gap-8 px-[var(--gutter)] py-10 sm:py-14">
        <Link href="/learn" className="inline-flex w-fit items-center gap-1 text-sm font-medium text-ink-700 hover:text-ink-900">
          <ArrowLeft aria-hidden="true" className="size-4" /> {t.allLessons}
        </Link>
        <header className="flex flex-col gap-3">
          <span className="flex flex-wrap items-center gap-2">
            <Badge>{t.levels[lesson.level]}</Badge>
            <span className="text-sm text-ink-500">
              {t.categories[lesson.category]} · {t.minRead(lesson.minutes)}
            </span>
          </span>
          <h1 tabIndex={-1} className="text-3xl font-medium text-ink-900 outline-none sm:text-[2.5rem] sm:leading-tight">
            {lesson.title}
          </h1>
          <p className="flex items-start gap-2 rounded-[var(--radius-card)] bg-paper-sunken p-4 text-ink-900">
            <Target aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand" />
            <span>
              <strong>{t.youllLearn}</strong> {lang === "en" ? lesson.objective.charAt(0).toLowerCase() + lesson.objective.slice(1) : lesson.objective}
            </span>
          </p>
        </header>

        {lesson.sections.map((s) => (
          <section key={s.heading} className="flex flex-col gap-3">
            <h2 className="text-xl font-medium text-ink-900">{s.heading}</h2>
            {s.body.map((p) => (
              <p key={p} className="text-ink-700">
                {p}
              </p>
            ))}
          </section>
        ))}

        <section aria-labelledby="example-h" className="flex flex-col gap-3">
          <h2 id="example-h" className="text-xl font-medium text-ink-900">
            {t.exampleTitle}
          </h2>
          <figure className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5">
            <figcaption className="text-sm font-medium text-ink-500">
              {t.notReal(lesson.example.label)}
            </figcaption>
            <blockquote className="rounded-[var(--radius-control)] bg-paper-sunken p-4 font-mono text-sm break-words text-ink-900">
              {lesson.example.message}
            </blockquote>
            <p className="font-medium text-ink-900">{t.warningSigns}</p>
            <ul className="flex list-disc flex-col gap-1 pl-5 text-ink-700">
              {lesson.example.signs.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </figure>
        </section>

        <section aria-labelledby="takeaway-h" className="flex flex-col gap-3 border-l-2 border-brand pl-5">
          <h2 id="takeaway-h" className="text-xl font-medium text-ink-900">
            {t.remember}
          </h2>
          <ul className="flex flex-col gap-1.5 text-ink-900">
            {lesson.takeaway.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="quiz-h" className="flex flex-col gap-3">
          <h2 id="quiz-h" className="text-xl font-medium text-ink-900">
            {t.quickCheck}
          </h2>
          <Quiz slug={lesson.slug} questions={lesson.quiz} />
        </section>

        <nav aria-label={t.nextNav} className="flex flex-wrap justify-between gap-3 border-t border-line pt-6">
          <Link href="/learn/practice" className="font-medium text-brand underline-offset-2 hover:underline">
            {t.tryGame}
          </Link>
          {next && (
            <Link href={`/learn/${next.slug}`} className="inline-flex items-center gap-1 font-medium text-ink-900 hover:underline">
              {t.next(next.title)} <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          )}
        </nav>
      </article>
    </PageShell>
  );
}
