import type { Metadata } from "next";
import { dictOf } from "@/i18n/server";
import { Suspense } from "react";
import { PageShell } from "@/components/site/page-shell";
import { Skeleton } from "@/components/ui/states";
import { ResetForm } from "@/features/auth/reset-form";

export async function generateMetadata({ params }: PageProps<"/[lang]/reset-password">): Promise<Metadata> {
  const t = (await dictOf(params)).auth.reset;
  return { title: t.title, robots: { index: false }, referrer: "no-referrer" };
}

export default async function Page({ params }: PageProps<"/[lang]/reset-password">) {
  const a = (await dictOf(params)).auth;
  const t = a.reset;
  return (
    <PageShell>
      <div className="mx-auto flex max-w-md flex-col gap-8 px-[var(--gutter)] py-12 sm:py-16">
        <div className="flex flex-col gap-2">
          <h1 tabIndex={-1} className="text-3xl font-medium text-ink-900 outline-none">
            {t.title}
          </h1>
          <p className="text-ink-700">{t.intro}</p>
        </div>
        <Suspense fallback={<Skeleton className="h-56 w-full" />}>
          <ResetForm />
        </Suspense>
      </div>
    </PageShell>
  );
}
