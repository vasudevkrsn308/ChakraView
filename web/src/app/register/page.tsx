import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/site/page-shell";
import { Skeleton } from "@/components/ui/states";
import { AuthForm } from "@/features/auth/auth-form";

export const metadata: Metadata = { title: "Create your free account", robots: { index: false } };

export default function Page() {
  return (
    <PageShell>
      <div className="mx-auto flex max-w-md flex-col gap-8 px-[var(--gutter)] py-12 sm:py-16">
        <div className="flex flex-col gap-2">
          <h1 tabIndex={-1} className="text-3xl font-semibold text-ink-900 outline-none">
            Create your free account
          </h1>
          <p className="text-ink-700">Save check results, keep your learning progress on every device, and manage your security.</p>
        </div>
        <Suspense fallback={<Skeleton className="h-72 w-full" />}>
          <AuthForm mode="register" />
        </Suspense>
        <p className="text-sm text-ink-500">
          We only ask for your email and a password. Every check works without an account too.
        </p>
      </div>
    </PageShell>
  );
}
