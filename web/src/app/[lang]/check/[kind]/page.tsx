import { Link2, MessageSquareText, Phone, QrCode, ShieldAlert, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Link from "@/components/i18n/link";
import { PageShell } from "@/components/site/page-shell";
import { Skeleton } from "@/components/ui/states";
import { CHECK_KINDS, checkPagesFor, type CheckKind } from "@/content/check-pages";
import { RecentOfKind } from "@/features/check-pages/recent-of-kind";
import { ScamCenter } from "@/features/scam-center/scam-center";
import { langOf } from "@/i18n/server";

// Four dedicated check pages (owner, 2026-12-06). Unknown kinds stay real 404s.
export const instant = false;

const ICON: Record<CheckKind, LucideIcon> = { link: Link2, message: MessageSquareText, qr: QrCode, call: Phone };
const isKind = (k: string): k is CheckKind => (CHECK_KINDS as string[]).includes(k);

export function generateStaticParams() {
  return CHECK_KINDS.map((kind) => ({ kind }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/check/[kind]">): Promise<Metadata> {
  const lang = await langOf(params);
  const { kind } = await params;
  if (!isKind(kind)) return {};
  const p = checkPagesFor(lang).pages[kind];
  return { title: p.title, description: p.intro };
}

export default async function CheckKindPage({ params }: PageProps<"/[lang]/check/[kind]">) {
  const lang = await langOf(params);
  const { kind } = await params;
  if (!isKind(kind)) notFound();
  const t = checkPagesFor(lang);
  const p = t.pages[kind];
  const Icon = ICON[kind];
  return (
    <PageShell>
      <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-8 px-[var(--gutter)] py-10 sm:py-14">
        <div className="flex items-start gap-4">
          <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl border border-line bg-surface text-ink-900">
            <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
          </span>
          <div className="flex max-w-[var(--reading-max)] flex-col gap-2">
            <h1 tabIndex={-1} className="text-3xl font-medium text-ink-900 outline-none sm:text-[2.5rem] sm:leading-tight">{p.title}</h1>
            <p className="text-lg text-ink-700">{p.intro}</p>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Suspense fallback={<Skeleton className="h-80 w-full" />}>
              <ScamCenter fixedMode={kind} />
            </Suspense>
          </div>
          <aside className="flex flex-col gap-4 lg:col-span-4">
            <section aria-labelledby="tips-h" className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5">
              <h2 id="tips-h" className="flex items-center gap-2 font-medium text-ink-900">
                <ShieldAlert aria-hidden="true" className="size-4 text-risk-high" /> {p.tipsTitle}
              </h2>
              <ul className="flex flex-col gap-2 text-sm text-ink-700">
                {p.tips.map((tip) => (
                  <li key={tip} className="flex gap-2">
                    <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-ink-500" />
                    {tip}
                  </li>
                ))}
              </ul>
            </section>
            <RecentOfKind kind={kind} />
            <nav aria-label={t.other} className="flex flex-col gap-2">
              <h2 className="text-sm font-medium text-ink-500">{t.other}</h2>
              <ul className="grid grid-cols-2 gap-2">
                {CHECK_KINDS.filter((k) => k !== kind).map((k) => {
                  const I = ICON[k];
                  return (
                    <li key={k}>
                      <Link href={`/check/${k}`} className="flex h-full items-center gap-2 rounded-[var(--radius-control)] border border-line bg-surface px-3 py-2.5 text-sm font-medium text-ink-900 hover:border-ink-700">
                        <I aria-hidden="true" className="size-4 shrink-0 text-ink-500" /> {t.pages[k].title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>
        </div>
      </div>
    </PageShell>
  );
}
