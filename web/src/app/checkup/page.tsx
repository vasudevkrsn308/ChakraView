import type { Metadata } from "next";
import { PageIntro, PageShell } from "@/components/site/page-shell";
import { CHECKUP } from "@/content/checkup";
import { Checkup } from "@/features/checkup/checkup";

export const metadata: Metadata = {
  title: "Safety checkup",
  description: `${CHECKUP.length} quick questions about your phone, accounts and UPI habits, with a score and the fixes that matter most. Answers never leave your device.`,
};

export default function CheckupPage() {
  return (
    <PageShell>
      <div className="mx-auto flex max-w-[var(--reading-max)] flex-col gap-10 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow="Safety checkup" title="How scam-proof are your habits?">
          {CHECKUP.length} quick questions, about two minutes. You get a score and the fixes that matter most. Your
          answers stay on this device and are never sent anywhere.
        </PageIntro>
        <Checkup />
      </div>
    </PageShell>
  );
}
