import { ArrowRight, Check, ChevronDown, LockKeyhole, ShieldAlert } from "lucide-react";
import Link from "@/components/i18n/link";
import type { Landing } from "@/content/landing";
import type { Dict } from "@/i18n/dict";

/**
 * Landing sections added in the V1 upgrade (UPGRADE_PLAN.md phase 3). Server components: no JS.
 * Each section has its own composition (no repeated card grids, DESIGN.md §14).
 */

/** "What a check shows you": a faithful miniature of the real result screen, labelled as an example. */
export function ResultPreview({ c, t }: { c: Landing["preview"]; t: Dict }) {
  const callouts = [c.callouts.evidence, c.callouts.next, c.callouts.limits];
  return (
    <section aria-labelledby="preview-heading" className="border-y border-line bg-paper-sunken">
      <div className="mx-auto grid max-w-[var(--content-max)] grid-cols-1 items-center gap-12 px-[var(--gutter)] py-20 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <h2 id="preview-heading" className="text-3xl text-ink-900 sm:text-[2.5rem] sm:leading-tight">
            {c.title}
          </h2>
          <p className="mt-4 text-lg text-ink-700">{c.body}</p>
          <ol className="mt-8 flex flex-col gap-4">
            {callouts.map((text, i) => (
              <li key={text} className="flex items-start gap-4">
                <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-brand font-mono text-sm text-brand">
                  {i + 1}
                </span>
                <span className="pt-0.5 font-medium text-ink-900">{text}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* aria-hidden: decorative miniature; the same information is in the numbered list. */}
        <div aria-hidden="true" className="min-w-0 lg:col-span-7">
          <div className="overflow-hidden rounded-[var(--radius-sheet)] border border-line bg-surface shadow-[var(--shadow-float)]">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
              <span className="truncate font-mono text-sm text-ink-500">{c.site}</span>
              <span className="shrink-0 rounded-full bg-paper-sunken px-3 py-1 text-xs font-medium text-ink-700">
                {t.report.demo}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-0 sm:grid-cols-5">
              <div className="flex flex-col gap-3 border-b border-line p-5 sm:col-span-2 sm:border-r sm:border-b-0">
                <span className="inline-flex w-fit items-center gap-2 rounded-[var(--radius-control)] bg-[color-mix(in_srgb,var(--risk-critical)_14%,transparent)] px-3 py-1.5 text-sm font-semibold text-risk-critical">
                  <ShieldAlert className="size-4" />
                  {t.report.risk.critical}
                </span>
                <span className="text-sm text-ink-500">{t.report.confidence.high}</span>
                <span className="mt-2 text-xs font-medium tracking-wide text-ink-500">{t.report.warningSigns}</span>
                <ul className="flex flex-col gap-2">
                  {c.signs.map((s) => (
                    <li key={s} className="flex items-start gap-2 text-sm text-ink-900">
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-risk-critical" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col gap-3 p-5 sm:col-span-3">
                <span className="text-xs font-medium tracking-wide text-ink-500">{t.report.whatToDo}</span>
                <ol className="flex flex-col gap-2">
                  {c.steps.map((s, i) => (
                    <li
                      key={s}
                      className={
                        i === 0
                          ? "rounded-[var(--radius-control)] bg-ink-900 px-3 py-2 text-sm text-[var(--surface)]"
                          : "rounded-[var(--radius-control)] bg-paper-sunken px-3 py-2 text-sm text-ink-700"
                      }
                    >
                      {s}
                    </li>
                  ))}
                </ol>
                <span className="mt-2 text-xs font-medium tracking-wide text-ink-500">{t.report.couldntVerify}</span>
                <div className="h-2 w-3/4 rounded-full bg-paper-sunken" />
                <div className="h-2 w-1/2 rounded-full bg-paper-sunken" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** What a free account adds. Checks never require it. */
export function AccountBand({ c }: { c: Landing["account"] }) {
  return (
    <section aria-labelledby="account-heading" className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] py-20">
      <div className="grid gap-10 rounded-[var(--radius-sheet)] border border-line bg-surface p-8 sm:p-10 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <h2 id="account-heading" className="text-3xl text-ink-900 sm:text-[2.25rem] sm:leading-tight">
            {c.title}
          </h2>
          <p className="text-lg text-ink-700">{c.body}</p>
          <div className="mt-2 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="inline-flex h-12 items-center gap-2 rounded-[var(--radius-control)] bg-brand px-6 font-medium text-[var(--surface)] transition-colors hover:bg-brand-strong"
            >
              {c.create} <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex h-12 items-center rounded-[var(--radius-control)] px-4 font-medium text-ink-900 underline-offset-4 hover:underline"
            >
              {c.signIn}
            </Link>
          </div>
        </div>
        <ul className="flex flex-col divide-y divide-line self-center">
          {c.items.map((item) => (
            <li key={item} className="flex items-start gap-3 py-3.5 text-ink-900">
              <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-teal" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Actual data practices of this version (must match the privacy notice). */
export function PrivacyFacts({ c }: { c: Landing["privacy"] }) {
  return (
    <section aria-labelledby="privacy-heading" className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] py-20">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="flex items-start gap-4">
          <LockKeyhole aria-hidden="true" className="mt-2 size-7 shrink-0 text-brand" strokeWidth={1.75} />
          <div>
            <h2 id="privacy-heading" className="text-3xl text-ink-900 sm:text-[2.25rem] sm:leading-tight">
              {c.title}
            </h2>
            <p className="mt-2 text-ink-700">{c.body}</p>
          </div>
        </div>
        <Link href="/privacy" className="inline-flex items-center gap-1 font-medium text-brand underline-offset-4 hover:underline">
          {c.more} <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <ul className="mt-10 grid gap-x-10 border-t border-line sm:grid-cols-2">
        {c.items.map((item) => (
          <li key={item} className="flex items-start gap-3 border-b border-line py-4 text-ink-900">
            <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-teal" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** FAQ: native <details> (keyboard and screen-reader accessible without JS), grouped by topic. */
export function Faq({ c }: { c: Landing["faq"] }) {
  // Compact (owner, 2026-12-06): each topic is a closed row; questions open inside it.
  return (
    <section id="faq" aria-labelledby="faq-heading" className="border-t border-line bg-paper-sunken">
      <div className="mx-auto grid max-w-[var(--content-max)] gap-6 px-[var(--gutter)] py-12 lg:grid-cols-12 lg:gap-10">
        <h2 id="faq-heading" className="text-2xl text-ink-900 sm:text-3xl lg:col-span-4">
          {c.title}
        </h2>
        <div className="divide-y divide-line overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface lg:col-span-8">
          {c.categories.map((cat) => (
            <details key={cat.name} className="faq-item group/cat">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 font-medium text-ink-900 hover:bg-paper-sunken [&::-webkit-details-marker]:hidden">
                <span>
                  {cat.name} <span className="text-sm font-normal text-ink-500">({cat.qa.length})</span>
                </span>
                <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-ink-500 transition-transform duration-200 group-open/cat:rotate-180" />
              </summary>
              <div className="divide-y divide-line border-t border-line px-4">
                {cat.qa.map(([q, a]) => (
                  <details key={q} className="faq-item group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-2.5 text-[0.9375rem] text-ink-900 [&::-webkit-details-marker]:hidden">
                      {q}
                      <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-ink-500 transition-transform duration-200 group-open:rotate-180" />
                    </summary>
                    <p className="pb-3 text-[0.9375rem] text-ink-700">{a}</p>
                  </details>
                ))}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
