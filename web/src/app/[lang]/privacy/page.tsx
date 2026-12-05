import type { Metadata } from "next";
import { PageIntro, PageShell } from "@/components/site/page-shell";

export const metadata: Metadata = { title: "Privacy", description: "What ChakraView does with the things you check." };

export default function PrivacyPage() {
  return (
    <PageShell>
      <article className="mx-auto flex max-w-[var(--content-max)] flex-col gap-8 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow="Draft, pending legal review" title="Privacy">
          A plain-language description of how this preview handles your information today. It will be replaced by a
          reviewed policy before ChakraView launches publicly.
        </PageIntro>
        <div className="flex max-w-[var(--reading-max)] flex-col gap-6 text-ink-700">
          <section className="flex flex-col gap-2">
            <h2 className="text-xl font-medium text-ink-900">What you check</h2>
            <ul className="flex list-disc flex-col gap-1.5 pl-5">
              <li>If you aren&apos;t signed in, links and messages you check are analysed and then discarded. Nothing is saved.</li>
              <li>
                If you are signed in, your history keeps a short record of each check: what kind it was, the result, the
                website name (for links) or message type, the warning signs found, and the date. It never keeps the text
                of your messages. You can delete any entry, and entries are deleted automatically after 180 days
                unless you saved them as a report.
              </li>
              <li>
                A full report is kept only when you press Save. It can quote short parts (up to 200 characters) of what
                you checked. You can delete saved reports at any time.
              </li>
              <li>QR codes are read on your device. The image is never uploaded; only a web address inside it is sent for checking.</li>
              <li>Passwords you test or generate never leave your device.</li>
              <li>Safety checkup answers stay on your device and are never sent or saved.</li>
              <li>A scam warning you share is sent by your own phone. It names only the website or the kind of message, never what you pasted.</li>
              <li>
                Links you check are also looked up on URLhaus (abuse.ch), a public list of harmful websites. Only the web
                address is sent, never message text.
              </li>
            </ul>
          </section>
          <section className="flex flex-col gap-2">
            <h2 className="text-xl font-medium text-ink-900">Your account</h2>
            <ul className="flex list-disc flex-col gap-1.5 pl-5">
              <li>We store your email address, your password in scrambled (hashed) form that can&apos;t be turned back into the password, your lesson progress and your settings.</li>
              <li>Password-reset emails are sent through Resend, an email delivery service. It receives your email address and the message.</li>
              <li>In Settings you can download everything we hold about you, or delete your account and all of it.</li>
            </ul>
          </section>
          <section className="flex flex-col gap-2">
            <h2 className="text-xl font-medium text-ink-900">Cookies, logs and tracking</h2>
            <ul className="flex list-disc flex-col gap-1.5 pl-5">
              <li>We use two essential cookies: one keeps you signed in, one protects forms from misuse. No advertising or analytics trackers.</li>
              <li>Your browser remembers your larger-text setting, and that you&apos;ve seen the intro during this visit. These stay on your device.</li>
              <li>Our servers keep short technical logs (time, page address, result code, how long it took, a request reference) without the content you checked.</li>
              <li>
                For security we log sign-ins and account changes with a shortened IP address that can&apos;t pinpoint
                you. The address is removed after 90 days and the log entry after one year.
              </li>
            </ul>
          </section>
        </div>
      </article>
    </PageShell>
  );
}
