"use client";

import { Phone } from "lucide-react";
import Link from "@/components/i18n/link";
import { Mark } from "@/components/brand/logo";
import { useDict } from "@/components/i18n/use-dict";

/** Footer with the always-available help route (WCAG 3.2.6 consistent help). */
export function SiteFooter() {
  const t = useDict().footer;
  return (
    <footer className="mt-auto border-t border-line bg-paper">
      <div className="mx-auto grid max-w-[var(--content-max)] gap-8 px-[var(--gutter)] py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <Mark height={28} />
            <span className="font-medium text-ink-900">ChakraView</span>
          </div>
          <p className="max-w-sm text-sm text-ink-700">
            {t.tagline}
          </p>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <h2 className="font-medium text-ink-900">{t.lostMoney}</h2>
          <a href="tel:1930" className="inline-flex w-fit items-center gap-2 font-medium text-risk-high hover:underline">
            <Phone aria-hidden="true" className="size-4" /> {t.call1930}
          </a>
          <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="w-fit text-ink-700 underline-offset-2 hover:underline">
            {t.reportPortal}
          </a>
          <Link href="/help" className="w-fit text-ink-700 underline-offset-2 hover:underline">
            {t.stepHelp}
          </Link>
          <Link href="/complaint" className="w-fit text-ink-700 underline-offset-2 hover:underline">
            {t.prepareComplaint}
          </Link>
          <p className="text-xs text-ink-500">{t.officialNote}</p>
        </div>
        <nav aria-label={t.navLabel} className="flex flex-col gap-2 text-sm">
          <h2 className="font-medium text-ink-900">ChakraView</h2>
          <Link href="/guides" className="w-fit text-ink-700 underline-offset-2 hover:underline">{t.guides}</Link>
          <Link href="/alerts" className="w-fit text-ink-700 underline-offset-2 hover:underline">{t.alerts}</Link>
          <Link href="/#faq" className="w-fit text-ink-700 underline-offset-2 hover:underline">{t.faq}</Link>
          <Link href="/about" className="w-fit text-ink-700 underline-offset-2 hover:underline">{t.about}</Link>
          <Link href="/privacy" className="w-fit text-ink-700 underline-offset-2 hover:underline">{t.privacy}</Link>
          <Link href="/terms" className="w-fit text-ink-700 underline-offset-2 hover:underline">{t.terms}</Link>
        </nav>
      </div>
    </footer>
  );
}
