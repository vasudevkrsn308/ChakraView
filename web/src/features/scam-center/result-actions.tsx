"use client";

import { Check, Copy, ExternalLink, Phone, Share2 } from "lucide-react";
import { useState } from "react";
import { useLocalePath } from "@/components/i18n/lang-context";
import { useDict } from "@/components/i18n/use-dict";
import type { Dict } from "@/i18n/dict";
import { Button } from "@/components/ui/button";
import type { Assessment } from "@/lib/api/assessment";

/** Results at or above this level get "report it" and "warn your family". */
const ACT_ON = new Set(["critical", "high", "medium"]);

// Official reporting channels, verified 5 Dec 2026 (same list as /alerts, web/src/content/alerts.ts).
const CHAKSHU = "https://sancharsaathi.gov.in/sfc/";
const CYBERCRIME = "https://cybercrime.gov.in/";

function whatWasChecked(a: Assessment, t: Dict["act"]): string {
  const site = a.subject.registrable_domain;
  switch (a.input_kind) {
    case "url":
    case "qr":
      return site ? t.msgWebsite(site) : t.msgLink;
    case "call":
      return t.msgCall;
    default:
      return (t.msgKinds as Record<string, string>)[a.context] ?? t.msgMessage;
  }
}

/**
 * The warning text people can forward, in the page's language. Privacy: it names only the
 * website (for links) or the kind of message. It never includes the message text, phone numbers
 * or anything the user typed.
 */
export function warningText(a: Assessment, origin: string, t: Dict, checkPath: string): string {
  const act = t.act;
  const dont = a.input_kind === "call" ? act.dontCall : a.input_kind === "url" || a.input_kind === "qr" ? act.dontSite : act.dontMsg;
  return act.warning(whatWasChecked(a, act), t.report.risk[a.classification], dont, `${origin}${checkPath}`);
}

export function ResultActions({ assessment: a }: { assessment: Assessment }) {
  const t = useDict();
  const act = t.act;
  const lp = useLocalePath();
  const [copied, setCopied] = useState(false);
  if (!ACT_ON.has(a.classification)) return null;

  const isWebsite = a.input_kind === "url" || a.input_kind === "qr";
  const text = () => warningText(a, window.location.origin, t, lp("/check"));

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
        {act.heading}
      </h3>

      <div className="flex flex-col gap-2">
        <p className="text-ink-700">
          {isWebsite ? act.reportWebsite : act.reportSender}
        </p>
        <div className="flex flex-wrap gap-2">
          {!isWebsite && (
            <a
              href={CHAKSHU}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-line-strong px-4 font-medium text-ink-900 transition-colors hover:border-ink-700"
            >
              {act.chakshu} <ExternalLink aria-hidden="true" className="size-4" />
              <span className="sr-only">{act.chakshuSr}</span>
            </a>
          )}
          <a
            href={CYBERCRIME}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-line-strong px-4 font-medium text-ink-900 transition-colors hover:border-ink-700"
          >
            {act.cybercrime} <ExternalLink aria-hidden="true" className="size-4" />
            <span className="sr-only">{act.newTabSr}</span>
          </a>
          <a
            href="tel:1930"
            className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-line-strong px-4 font-medium text-ink-900 transition-colors hover:border-ink-700"
          >
            <Phone aria-hidden="true" className="size-4 text-brand" /> {act.call1930}
          </a>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-line pt-4">
        <p className="text-ink-700">
          {isWebsite ? act.warnIntroSite : act.warnIntroMsg}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void share()}>
            <Share2 aria-hidden="true" className="size-4" /> {act.warn}
          </Button>
          <Button variant="secondary" onClick={() => void copy()} aria-live="polite">
            {copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
            {copied ? act.copied : act.copy}
          </Button>
        </div>
      </div>
    </section>
  );
}
