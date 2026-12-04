import type { Metadata } from "next";
import { PageIntro, PageShell } from "@/components/site/page-shell";

export const metadata: Metadata = { title: "Terms", description: "The terms for using the ChakraView preview." };

export default function TermsPage() {
  return (
    <PageShell>
      <article className="mx-auto flex max-w-[var(--content-max)] flex-col gap-8 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow="Draft, pending legal review" title="Terms of use">
          These preview terms will be replaced by reviewed terms before public launch.
        </PageIntro>
        <ul className="flex max-w-[var(--reading-max)] list-disc flex-col gap-2 pl-5 text-ink-700">
          <li>ChakraView gives automated guidance. It can be wrong, and it never guarantees that something is safe.</li>
          <li>Don&apos;t rely on it alone for financial or legal decisions. Verify through your bank or official channels.</li>
          <li>Don&apos;t submit other people&apos;s private information, or use ChakraView to attack or probe websites.</li>
          <li>Automated limits apply so the service stays available for everyone.</li>
          <li>In an emergency involving money, call 1930 and your bank first.</li>
        </ul>
      </article>
    </PageShell>
  );
}
