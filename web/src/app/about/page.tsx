import type { Metadata } from "next";
import { PageIntro, PageShell } from "@/components/site/page-shell";

export const metadata: Metadata = { title: "About", description: "What ChakraView is, how it works, and what it can't do." };

export default function AboutPage() {
  return (
    <PageShell>
      <article className="mx-auto flex max-w-[var(--content-max)] flex-col gap-8 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow="About" title="Cybersecurity for everyone">
          ChakraView helps anyone in India check suspicious links, messages, QR codes and calls, understand the evidence,
          and know what to do next, without needing to be a tech expert.
        </PageIntro>
        <div className="flex max-w-[var(--reading-max)] flex-col gap-6 text-ink-700">
          <section className="flex flex-col gap-2">
            <h2 className="text-xl font-semibold text-ink-900">How it works</h2>
            <p>
              Every check looks at the structure of what you send (for example, a website pretending to be your bank),
              compares it with patterns from real Indian scams, and, once connected, with threat-intelligence lists and
              an AI second opinion. Every result shows its evidence, how confident we are, and what we couldn&apos;t check.
            </p>
          </section>
          <section className="flex flex-col gap-2">
            <h2 className="text-xl font-semibold text-ink-900">What it can&apos;t do</h2>
            <ul className="flex list-disc flex-col gap-1.5 pl-5">
              <li>It can&apos;t guarantee anything is safe. New scams appear every day.</li>
              <li>It can&apos;t listen to, record or identify phone calls.</li>
              <li>It can&apos;t scan your phone or computer for viruses.</li>
              <li>It can&apos;t file police or bank complaints for you, but it shows you exactly where and how.</li>
            </ul>
          </section>
          <section className="flex flex-col gap-2">
            <h2 className="text-xl font-semibold text-ink-900">Early preview</h2>
            <p>
              ChakraView is in early development. Today, checks use built-in rules only; threat-intelligence lists and
              AI are being connected. Results always say which checks ran.
            </p>
          </section>
        </div>
      </article>
    </PageShell>
  );
}
