import type { Metadata } from "next";
import { dictOf } from "@/i18n/server";
import { Suspense } from "react";
import { PageShell } from "@/components/site/page-shell";
import { Skeleton } from "@/components/ui/states";
import { AuthForm } from "@/features/auth/auth-form";

export async function generateMetadata({ params }: PageProps<"/[lang]/register">): Promise<Metadata> {
  const t = (await dictOf(params)).auth.register;
  return { title: t.title, robots: { index: false } };
}

export default async function Page({ params }: PageProps<"/[lang]/register">) {
  const a = (await dictOf(params)).auth;
  const t = a.register;
  return (
    <PageShell>
      <div className="mx-auto flex max-w-md flex-col gap-8 px-[var(--gutter)] py-12 sm:py-16">
        <div className="flex flex-col gap-2">
          <h1 tabIndex={-1} className="text-3xl font-medium text-ink-900 outline-none">
            {t.title}
          </h1>
          <p className="text-ink-700">{t.intro}</p>
        </div>
        <Suspense fallback={<Skeleton className="h-72 w-full" />}>
          <AuthForm mode="register" />
        </Suspense>
        <p className="text-sm text-ink-500">
          {a.onlyEmail}
        </p>
      </div>
    </PageShell>
  );
}
