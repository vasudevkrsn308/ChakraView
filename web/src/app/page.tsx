import {
  ArrowRight, FileImage, Gamepad2, GraduationCap, KeyRound, Link2, MessageSquareText, Phone, QrCode, Sparkles,
} from "lucide-react"; // prettier-ignore
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { Mark } from "@/components/brand/logo";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Badge } from "@/components/ui/badge";
import { IntroOverlay } from "@/features/intro/intro-overlay";

type CheckChoice = { icon: LucideIcon; title: string; body: string; href?: string };

const CHECKS: CheckChoice[] = [
  { icon: Link2, title: "A suspicious link", body: "See what's wrong with a website address before you open it.", href: "/check?mode=link" },
  { icon: MessageSquareText, title: "A message", body: "SMS, WhatsApp, email, job, loan or payment messages.", href: "/check?mode=message" },
  { icon: Phone, title: "A phone call", body: "A 'bank', 'police' or 'courier' called? Check what they asked.", href: "/check?mode=call" },
  { icon: QrCode, title: "A QR code", body: "See where it really goes, or who it pays, before you scan.", href: "/check?mode=qr" },
  { icon: FileImage, title: "A screenshot", body: "Upload a picture of a chat or offer and we'll read it." },
  { icon: Sparkles, title: "Ask ChakraView AI", body: "Plain-language answers to everyday safety questions." },
];

const reveal = (i: number) => ({ ["--reveal-i" as string]: i });

export default function HomePage() {
  return (
    <>
      <IntroOverlay />
      <div id="page" className="paper-grain flex min-h-dvh flex-col">
        <div className="reveal" style={reveal(0)}>
          <SiteHeader />
        </div>

        <main id="main" className="flex-1">
          <section className="mx-auto grid max-w-[var(--content-max)] items-center gap-12 px-[var(--gutter)] pt-14 pb-16 lg:grid-cols-12 lg:pt-20">
            <div className="lg:col-span-7">
              <p className="reveal text-xs font-semibold tracking-[0.06em] text-brand uppercase" style={reveal(1)}>
                Cybersecurity for everyone
              </p>
              <h1
                tabIndex={-1}
                className="reveal mt-4 font-display text-[2.75rem] leading-[1.05] text-ink-900 outline-none sm:text-6xl lg:text-[4.5rem]"
                style={reveal(2)}
              >
                Your digital world.
                <br />
                Your protection.
              </h1>
              <p className="reveal mt-6 max-w-[34rem] text-lg text-ink-700" style={reveal(3)}>
                Stay safe from online scams, suspicious links, identity theft and digital threats.
              </p>
              <div className="reveal mt-8 flex flex-wrap gap-3" style={reveal(4)}>
                <Link
                  href="/check"
                  className="inline-flex h-12 items-center gap-2 rounded-[var(--radius-control)] bg-brand px-6 font-medium text-[var(--surface)] transition-colors hover:bg-brand-strong"
                >
                  Check something now <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                <Link
                  href="/help"
                  className="inline-flex h-12 items-center rounded-[var(--radius-control)] border border-ink-700 px-6 font-medium text-ink-900 hover:bg-paper-sunken"
                >
                  Already scammed? Get help
                </Link>
              </div>
            </div>
            <div className="reveal hidden justify-center lg:col-span-5 lg:flex" style={reveal(3)}>
              <Mark height={360} />
            </div>
          </section>

          <section
            aria-labelledby="checks-heading"
            className="reveal mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-20"
            style={reveal(5)}
          >
            <h2 id="checks-heading" className="text-2xl font-semibold text-ink-900 sm:text-[1.75rem]">
              What would you like to check?
            </h2>
            <ul className="mt-8 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
              {CHECKS.map(({ icon: Icon, title, body, href }) => {
                const content = (
                  <>
                    <Icon aria-hidden="true" className="size-6 text-brand" strokeWidth={1.75} />
                    <h3 className="text-lg font-semibold text-ink-900">{title}</h3>
                    <p className="text-[0.9375rem] text-ink-700">{body}</p>
                    {href ? (
                      <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-brand">
                        Check now <ArrowRight aria-hidden="true" className="size-3.5" />
                      </span>
                    ) : (
                      <Badge className="mt-auto">Coming soon</Badge>
                    )}
                  </>
                );
                return (
                  <li key={title} className="bg-surface">
                    {href ? (
                      <Link href={href} className="flex h-full flex-col gap-3 p-6 transition-colors hover:bg-paper-sunken">
                        {content}
                      </Link>
                    ) : (
                      <div className="flex h-full flex-col gap-3 p-6">{content}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="help-heading" className="bg-indigo text-[var(--on-indigo)]">
            <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-6 px-[var(--gutter)] py-14 md:flex-row md:items-center md:justify-between">
              <div className="flex max-w-xl flex-col gap-2">
                <h2 id="help-heading" className="text-2xl font-semibold sm:text-[1.75rem]">
                  Something already happened?
                </h2>
                <p className="opacity-90">
                  Lost money, shared an OTP, installed an app for a stranger, or got a scary &quot;police&quot; call?
                  Step-by-step help, starting with what to do in the next few minutes.
                </p>
              </div>
              <Link
                href="/help"
                className="inline-flex h-12 w-fit items-center gap-2 rounded-[var(--radius-control)] bg-[var(--on-indigo)] px-6 font-semibold text-indigo"
              >
                Get help now <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </section>

          <section aria-labelledby="learn-heading" className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pt-20">
            <h2 id="learn-heading" className="text-2xl font-semibold text-ink-900 sm:text-[1.75rem]">
              Learn the tricks before they reach you
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <Link href="/learn" className="flex gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-6 hover:border-ink-700">
                <GraduationCap aria-hidden="true" className="mt-0.5 size-7 shrink-0 text-brand" strokeWidth={1.75} />
                <span className="flex flex-col gap-1">
                  <span className="text-lg font-semibold text-ink-900">5-minute lessons</span>
                  <span className="text-ink-700">Phishing, UPI, OTPs and fake &quot;police&quot; calls, each with a quick check.</span>
                </span>
              </Link>
              <Link href="/learn/practice" className="flex gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-6 hover:border-ink-700">
                <Gamepad2 aria-hidden="true" className="mt-0.5 size-7 shrink-0 text-brand" strokeWidth={1.75} />
                <span className="flex flex-col gap-1">
                  <span className="text-lg font-semibold text-ink-900">Scam or genuine? game</span>
                  <span className="text-ink-700">Practise on 8 fictional messages and see the warning signs.</span>
                </span>
              </Link>
            </div>
          </section>

          <section aria-labelledby="pw-heading" className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] py-20">
            <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-8 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-4">
                <KeyRound aria-hidden="true" className="mt-1 size-7 shrink-0 text-brand" strokeWidth={1.75} />
                <div className="flex flex-col gap-1">
                  <h2 id="pw-heading" className="text-xl font-semibold text-ink-900">
                    Is your password strong enough?
                  </h2>
                  <p className="text-ink-700">Test it or make a new one. Everything happens on your device.</p>
                </div>
              </div>
              <Link
                href="/tools/password"
                className="inline-flex h-11 w-fit items-center gap-2 rounded-[var(--radius-control)] border border-ink-700 px-5 font-medium text-ink-900 hover:bg-paper-sunken"
              >
                Open password tools <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </section>
        </main>

        <SiteFooter />
      </div>
    </>
  );
}
