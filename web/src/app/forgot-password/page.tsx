import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/site/page-shell";
import { Skeleton } from "@/components/ui/states";
import { ForgotForm } from "@/features/auth/forgot-form";

export const metadata: Metadata = { title: "Forgot your password?", robots: { index: false }, referrer: "no-referrer" };

export default function Page() {
  return (
    <PageShell>
      <div className="mx-auto flex max-w-md flex-col gap-8 px-[var(--gutter)] py-12 sm:py-16">
        <div className="flex flex-col gap-2">
          <h1 tabIndex={-1} className="text-3xl font-semibold text-ink-900 outline-none">
            Forgot your password?
          </h1>
          <p className="text-ink-700">Enter your email and we&apos;ll send you a link to choose a new one.</p>
        </div>
        <Suspense fallback={<Skeleton className="h-56 w-full" />}>
          <ForgotForm />
        </Suspense>
      </div>
    </PageShell>
  );
}
