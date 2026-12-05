import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { PageIntro, PageShell } from "@/components/site/page-shell";
import { PRACTICE } from "@/content/practice";
import { PracticeGame } from "@/features/learn/practice-game";

export const metadata: Metadata = {
  title: "Scam or genuine? Practice game",
  description: "Practise spotting scam messages with fictional examples.",
};

export default function PracticePage() {
  return (
    <PageShell>
      <div className="mx-auto flex max-w-[var(--reading-max)] flex-col gap-8 px-[var(--gutter)] py-10 sm:py-14">
        <Link href="/learn" className="inline-flex w-fit items-center gap-1 text-sm font-medium text-ink-700 hover:text-ink-900">
          <ArrowLeft aria-hidden="true" className="size-4" /> Learn
        </Link>
        <PageIntro eyebrow="Simulation: all messages are fictional" title="Scam or genuine?">
          Read each message and decide. Take your time: that&apos;s the habit that beats scammers.
        </PageIntro>
        <PracticeGame items={PRACTICE} />
      </div>
    </PageShell>
  );
}
