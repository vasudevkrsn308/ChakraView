import type { Metadata } from "next";
import { dictOf } from "@/i18n/server";
import { PageShell } from "@/components/site/page-shell";
import { VerifyEmail } from "@/features/auth/verify-email";

export async function generateMetadata({ params }: PageProps<"/[lang]/verify-email">): Promise<Metadata> {
  return { title: (await dictOf(params)).auth.verify.title, robots: { index: false }, referrer: "no-referrer" };
}

export default async function Page({ params }: PageProps<"/[lang]/verify-email">) {
  const t = (await dictOf(params)).auth.verify;
  return (
    <PageShell>
      <div className="mx-auto flex max-w-md flex-col gap-8 px-[var(--gutter)] py-12 sm:py-16">
        <h1 tabIndex={-1} className="text-3xl text-ink-900 outline-none">
          {t.title}
        </h1>
        <VerifyEmail />
      </div>
    </PageShell>
  );
}
