import { ArrowRight, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro, PageShell } from "@/components/site/page-shell";

export const metadata: Metadata = {
  title: "UPI safety guide",
  description: "The rules that stop most UPI scams: PINs, collect requests, QR codes, fake customer care and fake payment screenshots.",
};

const RULES = [
  {
    title: "Your UPI PIN is only for paying",
    body: "You never enter a PIN, scan a QR code or approve a request to RECEIVE money. Anyone who says otherwise is trying to take money from you.",
  },
  {
    title: "Read every request before approving",
    body: "A collect request asks you to pay. Scammers label them 'refund', 'cashback' or 'prize'. If you weren't expecting it, decline it.",
  },
  {
    title: "Check the name before you pay a QR code",
    body: "After scanning, your app shows who will receive the money. Make sure it matches the shop or person. Fraudsters stick their own QR codes over real ones.",
  },
  {
    title: "Only trust 'payment received' in your own app",
    body: "Sellers are often sent fake 'payment successful' screenshots or SMS. Open your own UPI or bank app and check your balance or history before handing over goods.",
  },
  {
    title: "Find customer care inside the official app",
    body: "Fake helpline numbers appear in search results and social media. Use the help section inside your UPI or bank app, or the number on your card.",
  },
  {
    title: "Never share your screen or install apps for a caller",
    body: "Screen-sharing and remote-access apps let a stranger watch you type your PIN and control your phone.",
  },
];

export default function UpiGuidePage() {
  return (
    <PageShell>
      <article className="mx-auto flex max-w-[var(--content-max)] flex-col gap-10 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow="Money & payments" title="UPI safety: six rules that stop most scams">
          UPI is fast and safe when you know these rules. Scammers rely on people not knowing them.
        </PageIntro>

        <ol className="grid gap-4 md:grid-cols-2">
          {RULES.map((r, i) => (
            <li key={r.title} className="flex gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-5">
              <span
                aria-hidden="true"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-ink-900 font-semibold text-[var(--surface)] tabular-nums"
              >
                {i + 1}
              </span>
              <span className="flex flex-col gap-1">
                <span className="font-semibold text-ink-900">{r.title}</span>
                <span className="text-ink-700">{r.body}</span>
              </span>
            </li>
          ))}
        </ol>

        <section aria-labelledby="scammed-h" className="flex flex-col gap-4 rounded-[var(--radius-card)] bg-indigo p-6 text-[var(--on-indigo)]">
          <h2 id="scammed-h" className="text-xl font-semibold">
            Money already gone?
          </h2>
          <ol className="flex list-decimal flex-col gap-1.5 pl-5 opacity-95">
            <li>Call 1930 (National Cyber Crime Helpline) immediately. Quick reporting gives the best chance of the money being held.</li>
            <li>Call your bank on the number on your card or official app, and raise a complaint in your UPI app too.</li>
            <li>File the full report at cybercrime.gov.in and keep the transaction reference (UTR) number.</li>
          </ol>
          <div className="flex flex-wrap gap-3">
            <a href="tel:1930" className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] bg-[var(--on-indigo)] px-5 font-semibold text-indigo">
              <Phone aria-hidden="true" className="size-4" /> Call 1930
            </a>
            <Link href="/help#money-lost" className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-[var(--on-indigo)] px-5 font-semibold">
              Full step-by-step help <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <p className="text-sm opacity-75">Official helpline and portal · verified 4 Dec 2026</p>
        </section>

        <section className="flex flex-col gap-3 sm:flex-row">
          <Link href="/check?mode=qr" className="flex-1 rounded-[var(--radius-card)] border border-line bg-surface p-5 font-medium text-ink-900 hover:border-ink-700">
            Check a QR code before you pay →
          </Link>
          <Link href="/learn/upi-receiving-vs-paying" className="flex-1 rounded-[var(--radius-card)] border border-line bg-surface p-5 font-medium text-ink-900 hover:border-ink-700">
            5-minute UPI lesson with quiz →
          </Link>
        </section>
      </article>
    </PageShell>
  );
}
