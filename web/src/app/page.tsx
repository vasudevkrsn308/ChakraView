import Link from "next/link";
import { FileImage, Link2, MessageSquareText, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Logo, Mark } from "@/components/brand/logo";
import { IntroOverlay } from "@/features/intro/intro-overlay";

type CheckChoice = { icon: LucideIcon; title: string; body: string };

const CHECKS: CheckChoice[] = [
  {
    icon: Link2,
    title: "A suspicious link",
    body: "See what is known about a website before you open it.",
  },
  {
    icon: MessageSquareText,
    title: "A message",
    body: "SMS, WhatsApp, email, job or payment messages: spot the warning signs.",
  },
  {
    icon: FileImage,
    title: "A screenshot",
    body: "Upload a picture of a chat or offer and we'll read it for you.",
  },
  {
    icon: Sparkles,
    title: "Ask ChakraView AI",
    body: "Plain-language answers to everyday safety questions.",
  },
];

export default function HomePage() {
  return (
    <>
      <IntroOverlay />
      <div id="page" className="paper-grain flex min-h-dvh flex-col">
        <header className="reveal border-b border-line" style={{ ["--reveal-i" as string]: 0 }}>
          <div className="mx-auto flex h-16 max-w-[var(--content-max)] items-center px-[var(--gutter)]">
            <Link href="/" aria-label="ChakraView home" className="rounded-sm">
              <Logo height={32} />
            </Link>
          </div>
        </header>

        <main id="main" className="flex-1">
          <section className="mx-auto grid max-w-[var(--content-max)] items-center gap-12 px-[var(--gutter)] pt-14 pb-20 lg:grid-cols-12 lg:pt-24">
            <div className="lg:col-span-7">
              <p
                className="reveal text-xs font-semibold tracking-[0.06em] text-brand uppercase"
                style={{ ["--reveal-i" as string]: 1 }}
              >
                Cybersecurity for everyone
              </p>
              <h1
                tabIndex={-1}
                className="reveal mt-4 font-display text-[2.75rem] leading-[1.05] text-ink-900 outline-none sm:text-6xl lg:text-[4.5rem]"
                style={{ ["--reveal-i" as string]: 2 }}
              >
                Your digital world.
                <br />
                Your protection.
              </h1>
              <p
                className="reveal mt-6 max-w-[34rem] text-lg text-ink-700"
                style={{ ["--reveal-i" as string]: 3 }}
              >
                Stay safe from online scams, suspicious links, identity theft and digital threats.
              </p>
            </div>
            <div
              className="reveal hidden justify-center lg:col-span-5 lg:flex"
              style={{ ["--reveal-i" as string]: 3 }}
            >
              <Mark height={360} />
            </div>
          </section>

          <section
            aria-labelledby="checks-heading"
            className="reveal mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-24"
            style={{ ["--reveal-i" as string]: 4 }}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
              <h2 id="checks-heading" className="text-2xl font-semibold text-ink-900 sm:text-[1.75rem]">
                What would you like to check?
              </h2>
              <p className="text-sm text-ink-500">
                These checks are being built and will switch on here as each one goes live.
              </p>
            </div>
            <ul className="mt-8 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
              {CHECKS.map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex flex-col gap-3 bg-surface p-6">
                  <Icon aria-hidden="true" className="size-6 text-brand" strokeWidth={1.75} />
                  <h3 className="text-lg font-semibold text-ink-900">{title}</h3>
                  <p className="text-[0.9375rem] text-ink-700">{body}</p>
                  <span className="mt-auto inline-flex w-fit items-center rounded-full border border-line px-2.5 py-0.5 text-xs font-medium text-ink-500">
                    Coming soon
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </main>

        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-[var(--content-max)] flex-wrap items-center justify-between gap-4 px-[var(--gutter)] py-8 text-sm text-ink-500">
            <span>© ChakraView</span>
            <span>Early preview. Not yet a live service.</span>
          </div>
        </footer>
      </div>
    </>
  );
}
