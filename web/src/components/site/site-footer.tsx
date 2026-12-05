import { Phone } from "lucide-react";
import Link from "@/components/i18n/link";
import { Mark } from "@/components/brand/logo";

/** Footer with the always-available help route (WCAG 3.2.6 consistent help). */
export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-paper">
      <div className="mx-auto grid max-w-[var(--content-max)] gap-8 px-[var(--gutter)] py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <Mark height={28} />
            <span className="font-medium text-ink-900">ChakraView</span>
          </div>
          <p className="max-w-sm text-sm text-ink-700">
            Cybersecurity for everyone. Checks use built-in scam rules and a public list of harmful links, and
            results always show what we could and couldn&apos;t verify.
          </p>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <h2 className="font-medium text-ink-900">Lost money to a scam?</h2>
          <a href="tel:1930" className="inline-flex w-fit items-center gap-2 font-medium text-risk-high hover:underline">
            <Phone aria-hidden="true" className="size-4" /> Call 1930
          </a>
          <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="w-fit text-ink-700 underline-offset-2 hover:underline">
            Report at cybercrime.gov.in
          </a>
          <Link href="/help" className="w-fit text-ink-700 underline-offset-2 hover:underline">
            Step-by-step help
          </Link>
          <Link href="/complaint" className="w-fit text-ink-700 underline-offset-2 hover:underline">
            Prepare a complaint
          </Link>
          <p className="text-xs text-ink-500">India&apos;s official helpline and portal. Verified 4 Dec 2026.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2 text-sm">
          <h2 className="font-medium text-ink-900">ChakraView</h2>
          <Link href="/guides" className="w-fit text-ink-700 underline-offset-2 hover:underline">Safety guides</Link>
          <Link href="/alerts" className="w-fit text-ink-700 underline-offset-2 hover:underline">Official scam alerts</Link>
          <Link href="/about" className="w-fit text-ink-700 underline-offset-2 hover:underline">About</Link>
          <Link href="/privacy" className="w-fit text-ink-700 underline-offset-2 hover:underline">Privacy</Link>
          <Link href="/terms" className="w-fit text-ink-700 underline-offset-2 hover:underline">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}
