"use client";

import { Check, Copy, ExternalLink, Phone, Share2 } from "lucide-react";
import { useState } from "react";
import { RISK } from "@/components/report/risk-meta";
import { Button } from "@/components/ui/button";
import type { Assessment } from "@/lib/api/assessment";

/** Results at or above this level get "report it" and "warn your family". */
const ACT_ON = new Set(["critical", "high", "medium"]);

const CONTEXT_NAME: Record<string, string> = {
  sms: "an SMS",
  whatsapp: "a WhatsApp message",
  email: "an email",
  job: "a job offer message",
  loan: "a loan offer message",
  investment: "an investment offer message",
  lottery: "a prize or lottery message",
  shopping: "a shopping message",
  donation: "a donation request",
  payment: "a payment request",
};

// Official reporting channels, verified 5 Dec 2026 (same list as /alerts, web/src/content/alerts.ts).
const CHAKSHU = "https://sancharsaathi.gov.in/sfc/";
const CYBERCRIME = "https://cybercrime.gov.in/";

function whatWasChecked(a: Assessment): string {
  const site = a.subject.registrable_domain;
  switch (a.input_kind) {
    case "url":
    case "qr":
      return site ? `the website "${site}"` : "a link";
    case "call":
      return "a phone call";
    default:
      return CONTEXT_NAME[a.context] ?? "a message";
  }
}

/**
 * The warning text people can forward. Privacy: it names only the website (for links) or the
 * kind of message. It never includes the message text, phone numbers or anything the user typed.
 */
export function warningText(a: Assessment, origin: string): string {
  const level = RISK[a.classification].label.toLowerCase();
  const dont =
    a.input_kind === "call"
      ? "Don't share OTPs, PINs or bank details with callers, and don't install apps they ask for."
      : a.input_kind === "url" || a.input_kind === "qr"
        ? "Don't open it or enter any details."
        : "Don't click its links, reply, or share any OTP or PIN.";
  return (
    `Scam warning: ChakraView rated ${whatWasChecked(a)} as ${level}. ${dont}\n` +
    `If money is lost, call 1930 right away.\n` +
    `Check suspicious links and messages yourself: ${origin}/check`
  );
}

export function ResultActions({ assessment: a }: { assessment: Assessment }) {
  const [copied, setCopied] = useState(false);
  if (!ACT_ON.has(a.classification)) return null;

  const isWebsite = a.input_kind === "url" || a.input_kind === "qr";
  const text = () => warningText(a, window.location.origin);

  const share = async () => {
    const t = text();
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ text: t });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return; // user closed the sheet
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(t)}`, "_blank", "noopener,noreferrer");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section aria-labelledby="act-heading" className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-5">
      <h3 id="act-heading" className="text-lg font-medium text-ink-900">
        Stop it reaching others
      </h3>

      <div className="flex flex-col gap-2">
        <p className="text-ink-700">
          {isWebsite
            ? "Report the website so it can be investigated and taken down."
            : "Report the sender's number so it can be investigated and blocked."}
        </p>
        <div className="flex flex-wrap gap-2">
          {!isWebsite && (
            <a
              href={CHAKSHU}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-line-strong px-4 font-medium text-ink-900 transition-colors hover:border-ink-700"
            >
              Report on Chakshu <ExternalLink aria-hidden="true" className="size-4" />
              <span className="sr-only">(opens the official Sanchar Saathi website in a new tab)</span>
            </a>
          )}
          <a
            href={CYBERCRIME}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-line-strong px-4 font-medium text-ink-900 transition-colors hover:border-ink-700"
          >
            Report at cybercrime.gov.in <ExternalLink aria-hidden="true" className="size-4" />
            <span className="sr-only">(opens the official website in a new tab)</span>
          </a>
          <a
            href="tel:1930"
            className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-line-strong px-4 font-medium text-ink-900 transition-colors hover:border-ink-700"
          >
            <Phone aria-hidden="true" className="size-4 text-brand" /> Lost money? Call 1930
          </a>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-line pt-4">
        <p className="text-ink-700">
          Warn family and friends. The warning names {isWebsite ? "only the website" : "only the kind of message"}, never
          what you pasted.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void share()}>
            <Share2 aria-hidden="true" className="size-4" /> Warn family
          </Button>
          <Button variant="secondary" onClick={() => void copy()} aria-live="polite">
            {copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
            {copied ? "Copied" : "Copy warning"}
          </Button>
        </div>
      </div>
    </section>
  );
}
