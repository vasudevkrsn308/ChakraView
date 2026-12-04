import type { Metadata } from "next";
import { Suspense } from "react";
import { PageIntro, PageShell } from "@/components/site/page-shell";
import { Skeleton } from "@/components/ui/states";
import { ScamCenter } from "@/features/scam-center/scam-center";

export const metadata: Metadata = {
  title: "Check something suspicious",
  description: "Check a suspicious link, message, QR code or phone call and see the evidence behind the result.",
};

export default function CheckPage() {
  return (
    <PageShell>
      <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-10 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow="Scam detection" title="Check something suspicious">
          Paste a link or message, upload a QR code, or tell us about a call. You&apos;ll see what we found, the evidence,
          and what to do next.
        </PageIntro>
        {/* useSearchParams (initial mode) renders on the client: static shell + skeleton meanwhile. */}
        <Suspense fallback={<Skeleton className="h-80 w-full" />}>
          <ScamCenter />
        </Suspense>
      </div>
    </PageShell>
  );
}
