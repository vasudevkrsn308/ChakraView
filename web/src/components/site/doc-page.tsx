import type { DocPage as Doc } from "@/content/legal";
import { PageIntro, PageShell } from "./page-shell";

/** Text page (About, Privacy, Terms): intro, then headed sections of paragraphs or bullet lists. */
export function DocPage({ doc }: { doc: Doc }) {
  return (
    <PageShell>
      <article className="mx-auto flex max-w-[var(--content-max)] flex-col gap-8 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow={doc.eyebrow} title={doc.title}>
          {doc.intro}
        </PageIntro>
        <div className="flex max-w-[var(--reading-max)] flex-col gap-6 text-ink-700">
          {doc.sections.map((s, i) => (
            <section key={s.heading ?? i} className="flex flex-col gap-2">
              {s.heading && <h2 className="text-xl font-medium text-ink-900">{s.heading}</h2>}
              {s.paragraphs?.map((p) => <p key={p}>{p}</p>)}
              {s.items && (
                <ul className="flex list-disc flex-col gap-1.5 pl-5">
                  {s.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </article>
    </PageShell>
  );
}
