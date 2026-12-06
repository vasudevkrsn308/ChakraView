import {
  ArrowRight, Gamepad2, GraduationCap, KeyRound, Link2, MessageSquareText, Phone, QrCode,
} from "lucide-react"; // prettier-ignore
import type { LucideIcon } from "lucide-react";
import Link from "@/components/i18n/link";
import { TextReveal } from "@/components/ui/text-reveal";
import { RobotMascot } from "@/features/mascot/robot-mascot";
import { SiteFooter } from "@/components/site/site-footer";
import { LandingDock } from "@/features/landing/landing-dock";
import { SiteHeader } from "@/components/site/site-header";
import { IntroOverlay } from "@/features/intro/intro-overlay";
import { GetStarted } from "@/features/get-started/get-started";
import { HeroBackdrop, HeroTitle } from "@/features/landing/hero-effects";
import { landingFor } from "@/content/landing";
import { AccountBand, Faq, PrivacyFacts, ResultPreview } from "@/features/landing/sections";
import { getDict } from "@/i18n/dict";
import { langOf } from "@/i18n/server";

type CheckKey = "link" | "message" | "call" | "qr";

const CHECKS: { key: CheckKey; icon: LucideIcon; href: string }[] = [
  { key: "link", icon: Link2, href: "/check/link" },
  { key: "message", icon: MessageSquareText, href: "/check/message" },
  { key: "call", icon: Phone, href: "/check/call" },
  { key: "qr", icon: QrCode, href: "/check/qr" },
];

const reveal = (i: number) => ({ ["--reveal-i" as string]: i });

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const lang = await langOf(params);
  const dict = getDict(lang);
  const t = dict.home;
  const landing = landingFor(lang);
  return (
    <>
      <IntroOverlay />
      <GetStarted />
      <div id="page" className="paper-grain flex min-h-dvh flex-col">
        <div className="reveal" style={reveal(0)}>
          <SiteHeader />
        </div>

        <main id="main" className="relative flex-1">
          <HeroBackdrop />
          <div className="relative">
          <section className="relative mx-auto grid max-w-[var(--content-max)] items-center gap-12 px-[var(--gutter)] pt-14 pb-16 lg:grid-cols-12 lg:pt-20">
            <div className="lg:col-span-7">
              <p className="reveal text-sm font-medium text-brand" style={reveal(1)}>
                {t.eyebrow}
              </p>
              <HeroTitle line1={t.titleLine1} line2={t.titleLine2} className="reveal mt-4 font-display text-[2.75rem] leading-[1.05] text-ink-900 outline-none sm:text-6xl lg:text-[4.5rem]" style={reveal(2)} />
              <TextReveal text={t.lead} className="mt-6 max-w-[34rem] text-lg text-ink-700" />
              <div className="reveal mt-8 flex flex-wrap gap-3" style={reveal(4)}>
                <Link
                  href="/check"
                  className="inline-flex h-12 items-center gap-2 rounded-[var(--radius-control)] bg-brand px-6 font-medium text-[var(--surface)] transition-colors hover:bg-brand-strong"
                >
                  {t.ctaCheck} <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                <Link
                  href="/help"
                  className="inline-flex h-12 items-center rounded-[var(--radius-control)] border border-ink-700 px-6 font-medium text-ink-900 hover:bg-paper-sunken"
                >
                  {t.ctaHelp}
                </Link>
              </div>
            </div>
            <div className="reveal hidden justify-center lg:col-span-5 lg:flex" style={reveal(3)}>
              <RobotMascot size={380} />
            </div>
          </section>
          </div>

          <section
            aria-labelledby="checks-heading"
            className="reveal mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-20"
            style={reveal(5)}
          >
            <h2 id="checks-heading" className="text-2xl font-medium text-ink-900 sm:text-[1.75rem]">
              {t.checksHeading}
            </h2>
            <ul className="mt-8 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
              {CHECKS.map(({ key, icon: Icon, href }) => {
                const { title, body } = t.checks[key];
                const content = (
                  <>
                    <Icon aria-hidden="true" className="size-6 text-brand" strokeWidth={1.75} />
                    <h3 className="text-lg font-medium text-ink-900">{title}</h3>
                    <p className="text-[0.9375rem] text-ink-700">{body}</p>
                    <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-brand">
                      {t.checkNow} <ArrowRight aria-hidden="true" className="size-3.5" />
                    </span>
                  </>
                );
                return (
                  <li key={title} className="bg-surface">
                    <Link href={href} className="flex h-full flex-col gap-3 p-6 transition-colors hover:bg-paper-sunken">
                      {content}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <ResultPreview c={landing.preview} t={dict} />

          <AccountBand c={landing.account} />

          <section aria-labelledby="help-heading" className="bg-indigo text-[var(--on-indigo)]">
            <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-6 px-[var(--gutter)] py-14 md:flex-row md:items-center md:justify-between">
              <div className="flex max-w-xl flex-col gap-2">
                <h2 id="help-heading" className="text-2xl font-medium sm:text-[1.75rem]">
                  {t.helpHeading}
                </h2>
                <p className="opacity-90">
                  {t.helpBody}
                </p>
              </div>
              <Link
                href="/help"
                className="inline-flex h-12 w-fit items-center gap-2 rounded-[var(--radius-control)] bg-[var(--on-indigo)] px-6 font-medium text-indigo"
              >
                {t.helpCta} <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </section>

          <section aria-labelledby="learn-heading" className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pt-20">
            <h2 id="learn-heading" className="text-2xl font-medium text-ink-900 sm:text-[1.75rem]">
              {t.learnHeading}
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <Link href="/learn" className="flex gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-6 hover:border-ink-700">
                <GraduationCap aria-hidden="true" className="mt-0.5 size-7 shrink-0 text-brand" strokeWidth={1.75} />
                <span className="flex flex-col gap-1">
                  <span className="text-lg font-medium text-ink-900">{t.lessonsTitle}</span>
                  <span className="text-ink-700">{t.lessonsBody}</span>
                </span>
              </Link>
              <Link href="/learn/practice" className="flex gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-6 hover:border-ink-700">
                <Gamepad2 aria-hidden="true" className="mt-0.5 size-7 shrink-0 text-brand" strokeWidth={1.75} />
                <span className="flex flex-col gap-1">
                  <span className="text-lg font-medium text-ink-900">{t.gameTitle}</span>
                  <span className="text-ink-700">{t.gameBody}</span>
                </span>
              </Link>
            </div>
          </section>

          <section aria-labelledby="pw-heading" className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] py-20">
            <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-8 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-4">
                <KeyRound aria-hidden="true" className="mt-1 size-7 shrink-0 text-brand" strokeWidth={1.75} />
                <div className="flex flex-col gap-1">
                  <h2 id="pw-heading" className="text-xl font-medium text-ink-900">
                    {t.pwHeading}
                  </h2>
                  <p className="text-ink-700">{t.pwBody}</p>
                </div>
              </div>
              <Link
                href="/tools/password"
                className="inline-flex h-11 w-fit items-center gap-2 rounded-[var(--radius-control)] border border-ink-700 px-5 font-medium text-ink-900 hover:bg-paper-sunken"
              >
                {t.pwCta} <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </section>
          <PrivacyFacts c={landing.privacy} />

          <Faq c={landing.faq} />
        </main>

        <SiteFooter />
        {/* Room so the dock never covers the footer (md+). */}
        <div aria-hidden="true" className="hidden h-24 md:block" />
        <LandingDock />
      </div>
    </>
  );
}
