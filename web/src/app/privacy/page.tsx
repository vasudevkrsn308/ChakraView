import type { Metadata } from "next";
import { PageIntro, PageShell } from "@/components/site/page-shell";

export const metadata: Metadata = { title: "Privacy", description: "What ChakraView does with the things you check." };

export default function PrivacyPage() {
  return (
    <PageShell>
      <article className="mx-auto flex max-w-[var(--content-max)] flex-col gap-8 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow="Draft, pending legal review" title="Privacy">
          A plain-language description of how this preview handles your information today. It will be replaced by a
          reviewed policy before ChakraView launches publicly.
        </PageIntro>
        <div className="flex max-w-[var(--reading-max)] flex-col gap-6 text-ink-700">
          <section className="flex flex-col gap-2">
            <h2 className="text-xl font-semibold text-ink-900">What you check</h2>
            <ul className="flex list-disc flex-col gap-1.5 pl-5">
              <li>Links and messages you submit are analysed and then discarded. We don&apos;t save them.</li>
              <li>QR codes are read on your device. The image is never uploaded; only a web address inside it is sent for checking.</li>
              <li>Passwords you test or generate never leave your device.</li>
              <li>
                When threat-intelligence or AI services are connected, the link or message text will be sent to them for
                analysis. This page and the check screen will name each service before that happens.
              </li>
            </ul>
          </section>
          <section className="flex flex-col gap-2">
            <h2 className="text-xl font-semibold text-ink-900">Accounts, cookies and tracking</h2>
            <ul className="flex list-disc flex-col gap-1.5 pl-5">
              <li>There are no accounts yet, and we don&apos;t use advertising or analytics trackers.</li>
              <li>Your browser remembers that you&apos;ve seen the intro animation (stored only on your device).</li>
              <li>Our servers keep short technical logs (time, error codes, a request reference) without the content you checked.</li>
            </ul>
          </section>
        </div>
      </article>
    </PageShell>
  );
}
