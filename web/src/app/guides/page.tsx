import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro, PageShell } from "@/components/site/page-shell";
import { GUIDES } from "@/content/guides";
import { GuideIcon } from "@/features/guides/guide-icon";

export const metadata: Metadata = {
  title: "Safety guides",
  description: "Plain-language guides for UPI, banking, WhatsApp, online shopping and senior citizens.",
};

export default function GuidesPage() {
  return (
    <PageShell>
      <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-10 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow="Guides" title="Safety guides">
          Short, practical rules you can follow today and share with family.
        </PageIntro>
        <ul className="grid gap-4 md:grid-cols-2">
          {GUIDES.map((g) => (
            <li key={g.slug}>
              <Link
                href={`/guides/${g.slug}`}
                className="flex h-full gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-6 transition-colors hover:border-ink-700"
              >
                <GuideIcon icon={g.icon} className="mt-0.5 size-7 shrink-0 text-brand" />
                <span className="flex flex-1 flex-col gap-1">
                  <span className="text-xs font-semibold tracking-[0.06em] text-ink-500 uppercase">{g.eyebrow}</span>
                  <span className="text-lg font-semibold text-ink-900">{g.title}</span>
                  <span className="text-ink-700">{g.short}</span>
                </span>
                <ArrowRight aria-hidden="true" className="mt-1 size-5 shrink-0 text-ink-500" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </PageShell>
  );
}
