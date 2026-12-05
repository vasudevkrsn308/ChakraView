import { ExternalLink, Phone } from "lucide-react";
import type { Metadata } from "next";
import { PageIntro, PageShell } from "@/components/site/page-shell";
import { ALERT_GROUPS, VERIFIED_ON } from "@/content/alerts";

export const metadata: Metadata = {
  title: "Official scam alerts",
  description: "Where to find India's official scam warnings from RBI, CERT-In and PIB, and where to report a scam.",
};

export default function AlertsPage() {
  return (
    <PageShell>
      <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-12 px-[var(--gutter)] py-10 sm:py-14">
        <PageIntro eyebrow="Scam alerts" title="Official scam alerts">
          New scams appear every week. These official sources publish warnings and take reports. ChakraView links to
          them directly and doesn&apos;t copy or change what they say.
        </PageIntro>

        <a
          href="tel:1930"
          className="flex w-fit items-center gap-3 rounded-[var(--radius-card)] border border-line-strong bg-surface px-5 py-4 text-ink-900 transition-colors hover:border-ink-700"
        >
          <Phone aria-hidden="true" className="size-5 text-brand" />
          <span>
            <span className="font-medium">Lost money? Call 1930 now.</span>{" "}
            <span className="text-ink-700">National Cyber Crime Helpline, free, every day.</span>
          </span>
        </a>

        {ALERT_GROUPS.map((group) => (
          <section key={group.title} aria-labelledby={`alerts-${group.title}`} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <h2 id={`alerts-${group.title}`} className="text-2xl font-medium text-ink-900">
                {group.title}
              </h2>
              <p className="text-ink-700">{group.intro}</p>
            </div>
            <ul className="grid gap-4 md:grid-cols-3">
              {group.sources.map((s) => (
                <li
                  key={s.name}
                  className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-6"
                >
                  <div className="flex flex-col gap-0.5">
                    <h3 className="text-lg font-medium text-ink-900">{s.name}</h3>
                    <p className="text-sm text-ink-500">{s.by}</p>
                  </div>
                  <p className="text-ink-700">{s.what}</p>
                  <p className="text-sm text-ink-700">
                    <span className="font-medium text-ink-900">Use it when: </span>
                    {s.useWhen}
                  </p>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex w-fit items-center gap-1.5 font-medium text-brand underline-offset-2 hover:underline"
                  >
                    {s.linkLabel}
                    <ExternalLink aria-hidden="true" className="size-4" />
                    <span className="sr-only">(opens an official website in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <p className="text-sm text-ink-500">
          Links checked on {VERIFIED_ON}. Before entering any details on an official website, check that the
          address in your browser is exactly the one shown when you hover or tap the link here.
        </p>
      </div>
    </PageShell>
  );
}
