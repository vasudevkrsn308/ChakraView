import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/site/page-shell";
import { Skeleton } from "@/components/ui/states";
import { ResetForm } from "@/features/auth/reset-form";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false }, referrer: "no-referrer" };

export default function Page() {
  return (
    <PageShell>
      <div className="mx-auto flex max-w-md flex-col gap-8 px-[var(--gutter)] py-12 sm:py-16">
        <div className="flex flex-col gap-2">
          <h1 tabIndex={-1} className="text-3xl font-semibold text-ink-900 outline-none">
            Choose a new password
          </h1>
          <p className="text-ink-700">Pick a password you don&apos;t use anywhere else.</p>
        </div>
        <Suspense fallback={<Skeleton className="h-56 w-full" />}>
          <ResetForm />
        </Suspense>
      </div>
    </PageShell>
  );
}
