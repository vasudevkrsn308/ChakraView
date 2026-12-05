import type { Metadata } from "next";
import { Suspense } from "react";
import { PageIntro, PageShell } from "@/components/site/page-shell";
import { Skeleton } from "@/components/ui/states";
import { ScamCenter } from "@/features/scam-center/scam-center";
import { dictOf } from "@/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[lang]/check">): Promise<Metadata> {
  const t = (await dictOf(params)).checkPage;
  return { title: t.metaTitle, description: t.metaDescription };
}

export default async function CheckPage({ params }: PageProps<"/[lang]/check">) {
  const t = (await dictOf(params)).checkPage;
  return (
    <PageShell>
      <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-10 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow={t.eyebrow} title={t.title}>
          {t.intro}
        </PageIntro>
        {/* useSearchParams (initial mode) renders on the client: static shell + skeleton meanwhile. */}
        <Suspense fallback={<Skeleton className="h-80 w-full" />}>
          <ScamCenter />
        </Suspense>
      </div>
    </PageShell>
  );
}
