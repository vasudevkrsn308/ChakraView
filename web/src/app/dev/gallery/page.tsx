import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { Report } from "@/components/report/report";
import { RiskBanner } from "@/components/report/risk-banner";
import { Badge } from "@/components/ui/badge";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/states";
import { criticalUrl, noKnownThreat, unableToVerify } from "@/features/gallery/fixtures";
import { InteractiveDemos } from "@/features/gallery/interactive-demos";
import type { Classification } from "@/lib/api/assessment";

export const metadata: Metadata = { title: "Component gallery", robots: { index: false } };

const CLASSES: Classification[] = ["critical", "high", "medium", "low", "no_known_threat", "unable_to_verify"];

/** Development-only review surface for the design system (TASKS.md 3.6–3.7). */
export default function GalleryPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <div className="min-h-dvh">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-[var(--content-max)] items-center justify-between px-[var(--gutter)]">
          <Logo />
          <Badge tone="brand">Dev gallery · fictional data</Badge>
        </div>
      </header>
      <main id="main" className="mx-auto flex max-w-[var(--content-max)] flex-col gap-16 px-[var(--gutter)] py-12">
        <h1 tabIndex={-1} className="text-3xl font-semibold text-ink-900 outline-none sm:text-4xl">
          Component gallery
        </h1>

        <section className="flex flex-col gap-6">
          <h2 className="text-2xl font-semibold text-ink-900">Risk banners, all six classes</h2>
          {CLASSES.map((c) => (
            <RiskBanner
              key={c}
              classification={c}
              summary="Example summary sentence for this classification."
              confidence={{ level: "medium", reasons: [] }}
              demo
            />
          ))}
        </section>

        <section className="flex flex-col gap-6">
          <h2 className="text-2xl font-semibold text-ink-900">Controls</h2>
          <InteractiveDemos />
        </section>

        <section className="flex flex-col gap-6">
          <h2 className="text-2xl font-semibold text-ink-900">States</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <EmptyState title="No saved reports yet" body="When you save a check, it appears here so you can come back to it." />
            <ErrorState
              title="We couldn't run this check"
              body="Our servers didn't respond. Please try again in a minute."
              requestId="01JDEMO0000000000000000000"
            />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-10">
          <h2 className="text-2xl font-semibold text-ink-900">Full reports</h2>
          <Report assessment={criticalUrl} />
          <Report assessment={unableToVerify} />
          <Report assessment={noKnownThreat} />
        </section>
      </main>
    </div>
  );
}
