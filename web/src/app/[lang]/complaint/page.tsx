import type { Metadata } from "next";
import { PageIntro, PageShell } from "@/components/site/page-shell";
import { ComplaintAssistant } from "@/features/complaint/complaint-assistant";

export const metadata: Metadata = {
  title: "Prepare a cybercrime complaint",
  description: "Put the facts in order before you call 1930 or file at cybercrime.gov.in. Nothing you type leaves your device.",
};

export default function ComplaintPage() {
  return (
    <PageShell>
      <div className="mx-auto flex max-w-[var(--reading-max)] flex-col gap-8 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow="Complaint assistant" title="Prepare your cybercrime complaint">
          Answer a few questions and get a clear summary to read out on a 1930 call or paste into cybercrime.gov.in.
          ChakraView can&apos;t file the complaint for you, but this makes filing faster.
        </PageIntro>
        <ComplaintAssistant />
      </div>
    </PageShell>
  );
}
