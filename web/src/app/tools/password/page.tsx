import type { Metadata } from "next";
import { PageIntro, PageShell } from "@/components/site/page-shell";
import { PasswordGenerator, StrengthChecker } from "@/features/password/password-tools";

export const metadata: Metadata = {
  title: "Password strength checker and generator",
  description: "Test how strong a password is and create a new one. Everything happens on your device.",
};

const TIPS = [
  ["Use a different password for every important account.", "If one site leaks it, the others stay safe."],
  ["Turn on two-step verification (2FA).", "Even if someone gets your password, they still need your phone."],
  ["Longer beats complicated.", "Four random words are stronger than a short password full of symbols."],
  ["Never share OTPs or passwords.", "No bank, company or official will ever ask for them."],
] as const;

export default function PasswordPage() {
  return (
    <PageShell>
      <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-10 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow="Password protection" title="Strong passwords, made simple">
          Check a password or make a new one. Nothing you type here leaves your device.
        </PageIntro>
        <div className="grid gap-6 lg:grid-cols-2">
          <StrengthChecker />
          <PasswordGenerator />
        </div>
        <section aria-labelledby="tips-h" className="flex flex-col gap-4">
          <h2 id="tips-h" className="text-2xl font-semibold text-ink-900">
            Four habits that protect you most
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {TIPS.map(([title, body]) => (
              <li key={title} className="flex flex-col gap-1 border-l-2 border-brand pl-4">
                <span className="font-semibold text-ink-900">{title}</span>
                <span className="text-ink-700">{body}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageShell>
  );
}
