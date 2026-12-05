import { ArrowRight, ClipboardList, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { PageIntro, PageShell } from "@/components/site/page-shell";

export const metadata: Metadata = {
  title: "Get help now: scam emergency steps",
  description: "What to do right now if you lost money, shared an OTP, installed an app for a stranger, or your account was taken over.",
};

type Scenario = {
  id: string;
  title: string;
  now: string[];
  day: string[];
  keep: string[];
};

const SCENARIOS: Scenario[] = [
  {
    id: "money-lost",
    title: "Money left my account (UPI, card or bank transfer)",
    now: [
      "Call 1930 (National Cyber Crime Helpline) immediately. Reporting within the first hours gives the best chance of the money being held.",
      "Call your bank on the number printed on your card, passbook or official app and ask them to block the card or UPI and raise a fraud complaint.",
      "Don't send more money to anyone who promises to 'reverse' or 'recover' it. That is a second scam.",
    ],
    day: [
      "File the full complaint at cybercrime.gov.in, using the acknowledgement number you get from 1930.",
      "Write down the time, amount, UPI ID or account it went to, and the transaction reference number.",
    ],
    keep: ["Screenshots of messages and payment screens", "Transaction reference (UTR) numbers", "Phone numbers, UPI IDs and links used by the scammer"],
  },
  {
    id: "otp-shared",
    title: "I shared an OTP, PIN or card details",
    now: [
      "Call your bank right away and ask them to block the card, UPI or net banking that the code was for.",
      "Change your UPI PIN and net-banking password from your own app (not from any link you were sent).",
      "If any money has already gone, call 1930 now.",
    ],
    day: ["Check your bank statement and SMS alerts for payments you didn't make.", "Report at cybercrime.gov.in if money was taken or someone tried to."],
    keep: ["The message or call details", "The time you shared the code"],
  },
  {
    id: "remote-app",
    title: "I installed an app because someone asked me to",
    now: [
      "Turn on flight mode or switch off mobile data and Wi-Fi to cut the scammer's connection.",
      "Uninstall the app (AnyDesk, TeamViewer, QuickSupport, or any app sent as a file/link).",
      "From a different phone, call your bank and ask them to block net banking, UPI and cards.",
    ],
    day: [
      "Change passwords for banking, email and UPI apps, from a device you trust.",
      "If money was taken, call 1930 and report at cybercrime.gov.in.",
      "If the app came as an .apk file, consider resetting the phone after backing up photos.",
    ],
    keep: ["The app's name", "The caller's number", "Screenshots of the conversation"],
  },
  {
    id: "account-taken",
    title: "My WhatsApp, email or social media account was taken over",
    now: [
      "Try to sign in and use 'Forgot password' or re-register your number (for WhatsApp) to kick the scammer out.",
      "Tell your contacts not to send money or codes to 'you'. Scammers message friends asking for help.",
    ],
    day: [
      "Turn on two-step verification on every account once you're back in.",
      "Use the platform's official 'hacked account' help page to recover it if you can't sign in.",
      "Report impersonation at cybercrime.gov.in if money was requested from your contacts.",
    ],
    keep: ["Messages sent from your account", "Emails about password or number changes"],
  },
  {
    id: "digital-arrest",
    title: "Someone claiming to be police, CBI or customs is threatening me",
    now: [
      "Hang up, or end the video call. Real police don't arrest people over video calls or ask for money to close a case.",
      "Don't pay, don't share Aadhaar or bank details, and don't stay on the call however frightening it sounds.",
      "Talk to a family member or someone you trust straight away. Scammers depend on you staying alone and secret.",
    ],
    day: ["Report the number at cybercrime.gov.in.", "If you paid anything, call 1930 immediately."],
    keep: ["The phone number and any IDs or documents they showed", "Screenshots or recordings if you have them"],
  },
  {
    id: "lost-phone",
    title: "My phone was lost or stolen",
    now: [
      "Call your mobile operator to block the SIM so nobody can receive your OTPs.",
      "Call your bank to block UPI and mobile banking linked to that number.",
      "Use your phone maker's 'find my device' service to lock or erase the phone.",
    ],
    day: ["File a police report: you'll need it for a replacement SIM and insurance.", "Change passwords for email and banking from another device."],
    keep: ["The phone's IMEI number (on the box or bill)", "The police report number"],
  },
];

function Steps({ title, items, tone }: { title: string; items: string[]; tone: "now" | "day" | "keep" }) {
  return (
    <div className="flex flex-col gap-2">
      <h3
        className={
          tone === "now"
            ? "text-sm font-medium text-risk-high"
            : "text-sm font-medium text-ink-500"
        }
      >
        {title}
      </h3>
      <ol className={tone === "keep" ? "flex list-disc flex-col gap-1.5 pl-5 text-ink-700" : "flex flex-col gap-2"}>
        {items.map((s, i) =>
          tone === "keep" ? (
            <li key={s}>{s}</li>
          ) : (
            <li key={s} className="flex gap-3 text-ink-900">
              <span
                aria-hidden="true"
                className={
                  tone === "now"
                    ? "mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-ink-900 text-sm font-medium text-[var(--surface)] tabular-nums"
                    : "mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-paper-sunken text-sm font-medium text-ink-700 tabular-nums"
                }
              >
                {i + 1}
              </span>
              <span>{s}</span>
            </li>
          ),
        )}
      </ol>
    </div>
  );
}

export default function HelpPage() {
  return (
    <PageShell>
      <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-10 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow="Get help now" title="Something already happened? Start here.">
          Pick what happened. The first steps are the most urgent. Acting quickly really does help.
        </PageIntro>

        <section
          aria-label="Emergency contacts"
          className="flex flex-col gap-4 rounded-[var(--radius-card)] bg-indigo p-6 text-[var(--on-indigo)] sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex flex-col gap-1">
            <p className="text-lg font-medium">Lost money to a scam?</p>
            <p className="opacity-90">
              Call India&apos;s National Cyber Crime Helpline as soon as possible, then report online.
            </p>
            <p className="text-sm opacity-75">Official helpline and portal · verified 4 Dec 2026</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="tel:1930"
              className="inline-flex h-12 items-center gap-2 rounded-[var(--radius-control)] bg-[var(--on-indigo)] px-5 text-lg font-medium text-indigo"
            >
              <Phone aria-hidden="true" className="size-5" /> Call 1930
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center rounded-[var(--radius-control)] border border-[var(--on-indigo)] px-5 font-medium"
            >
              cybercrime.gov.in
            </a>
          </div>
        </section>

        <Link
          href="/complaint"
          className="flex flex-col gap-2 rounded-[var(--radius-card)] border border-line bg-surface p-5 hover:border-ink-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="flex items-start gap-3">
            <ClipboardList aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-brand" strokeWidth={1.75} />
            <span className="flex flex-col">
              <span className="font-medium text-ink-900">Prepare your complaint first</span>
              <span className="text-ink-700">Answer a few questions and get a summary to read out on the 1930 call or paste into the portal.</span>
            </span>
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-brand">
            Start <ArrowRight aria-hidden="true" className="size-4" />
          </span>
        </Link>

        <nav aria-label="What happened?" className="flex flex-col gap-3">
          <h2 className="text-xl font-medium text-ink-900">What happened?</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {SCENARIOS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="flex min-h-14 items-center rounded-[var(--radius-card)] border border-line bg-surface px-4 py-3 font-medium text-ink-900 hover:border-ink-700"
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-6">
          {SCENARIOS.map((s) => (
            <section
              key={s.id}
              id={s.id}
              aria-labelledby={`${s.id}-h`}
              className="flex scroll-mt-6 flex-col gap-5 rounded-[var(--radius-card)] border border-line bg-surface p-6"
            >
              <h2 id={`${s.id}-h`} className="text-xl font-medium text-ink-900">
                {s.title}
              </h2>
              <Steps title="Do this now" items={s.now} tone="now" />
              <Steps title="Within 24 hours" items={s.day} tone="day" />
              <Steps title="Keep this evidence" items={s.keep} tone="keep" />
            </section>
          ))}
        </div>

        <p className="max-w-[var(--reading-max)] text-sm text-ink-500">
          This is general guidance, not legal advice. ChakraView can&apos;t file complaints for you. Use the official
          helpline and portal above. Not sure if something is a scam?{" "}
          <Link href="/check" className="text-brand underline underline-offset-2">
            Check it first
          </Link>
          .
        </p>
      </div>
    </PageShell>
  );
}
