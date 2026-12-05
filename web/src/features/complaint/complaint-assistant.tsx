"use client";

import { Check, Copy, Download, ExternalLink, Phone, Plus, Printer, ShieldCheck, Trash2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { TextArea, TextInput } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import {
  buildSummary, CONTACT_METHODS, EMPTY_DRAFT, EMPTY_PAYMENT, evidenceChecklist, SCENARIOS,
  totalAmount, type ComplaintDraft, type Payment,
} from "./model"; // prettier-ignore

import { useLang } from "@/components/i18n/lang-context";
import { useDict } from "@/components/i18n/use-dict";
import { HTML_LANG } from "@/i18n/config";

const STEP_COUNT = 5;

function hasContent(d: ComplaintDraft): boolean {
  return JSON.stringify(d) !== JSON.stringify(EMPTY_DRAFT);
}

function ChoiceCard({
  name,
  checked,
  onChange,
  title,
  hint,
  type = "radio",
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  hint?: string;
  type?: "radio" | "checkbox";
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-[var(--radius-card)] border p-4 transition-colors",
        "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-[var(--brand-600)]",
        checked ? "border-ink-900 bg-surface" : "border-line-strong bg-surface hover:border-ink-700",
      )}
    >
      <input type={type} name={name} checked={checked} onChange={onChange} className="mt-1 size-4 accent-[var(--brand-600)]" />
      <span className="flex flex-col">
        <span className="font-medium text-ink-900">{title}</span>
        {hint && <span className="text-sm text-ink-500">{hint}</span>}
      </span>
    </label>
  );
}

export function ComplaintAssistant() {
  const id = useId();
  const t = useDict().complaint;
  const locale = HTML_LANG[useLang()];
  const STEPS = t.steps;
  const [step, setStep] = useState(0);
  const [d, setD] = useState<ComplaintDraft>(EMPTY_DRAFT);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const headingRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  const done = step >= STEP_COUNT;
  const set = <K extends keyof ComplaintDraft>(k: K, v: ComplaintDraft[K]) => setD((prev) => ({ ...prev, [k]: v }));
  const setPayment = (i: number, k: keyof Payment, v: string) =>
    setD((prev) => ({ ...prev, payments: prev.payments.map((p, j) => (j === i ? { ...p, [k]: v } : p)) }));

  // Move focus to the new step's heading (not on first render).
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  // Warn before closing the tab with unsaved answers (nothing is stored anywhere).
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (hasContent(d) && !done) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [d, done]);

  const next = () => {
    if (step === 0 && !d.scenario) return setError(t.errScenario);
    if (step === 2 && d.moneyLost === null) return setError(t.errMoney);
    setError(null);
    setStep((s) => s + 1);
  };
  const back = () => {
    setError(null);
    setStep((s) => Math.max(0, s - 1));
  };

  const summary = buildSummary(d, t, locale);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setError(t.errCopy);
    }
  };
  const download = () => {
    const blob = new Blob([summary], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `complaint-summary-${d.date || "draft"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (done) {
    const total = totalAmount(d);
    return (
      <div className="flex flex-col gap-8">
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-medium text-ink-900 outline-none">
          {t.ready}
        </h2>

        {d.moneyLost && (
          <section aria-label={t.urgent} className="complaint-no-print flex flex-col gap-3 rounded-[var(--radius-card)] bg-indigo p-6 text-[var(--on-indigo)]">
            <p className="text-lg font-medium">
              {t.moneyWasLost(total > 0 ? `₹${total.toLocaleString(locale)}` : "")}
            </p>
            <p className="opacity-90">{t.reportQuickly}</p>
            <a href="tel:1930" className="inline-flex h-12 w-fit items-center gap-2 rounded-[var(--radius-control)] bg-[var(--on-indigo)] px-5 text-lg font-medium text-indigo">
              <Phone aria-hidden="true" className="size-5" /> {t.call1930}
            </a>
          </section>
        )}

        <section aria-labelledby={`${id}-sum`} className="flex flex-col gap-3">
          <div className="complaint-no-print flex flex-wrap items-center justify-between gap-3">
            <h3 id={`${id}-sum`} className="text-lg font-medium text-ink-900">
              {t.summaryTitle}
            </h3>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={copy}>
                {copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
                {copied ? t.copied : t.copy}
              </Button>
              <Button variant="secondary" onClick={download}>
                <Download aria-hidden="true" className="size-4" /> {t.download}
              </Button>
              <Button variant="secondary" onClick={() => window.print()}>
                <Printer aria-hidden="true" className="size-4" /> {t.print}
              </Button>
            </div>
          </div>
          <pre
            data-testid="complaint-summary"
            className="complaint-print overflow-x-auto rounded-[var(--radius-card)] border border-line bg-surface p-5 font-mono text-sm leading-relaxed whitespace-pre-wrap text-ink-900"
          >
            {summary}
          </pre>
          {error && <p role="alert" className="text-sm text-risk-critical">{error}</p>}
        </section>

        <section aria-labelledby={`${id}-next`} className="complaint-no-print flex flex-col gap-3">
          <h3 id={`${id}-next`} className="text-lg font-medium text-ink-900">
            {t.nextTitle}
          </h3>
          <ol className="flex list-decimal flex-col gap-2 pl-5 text-ink-900">
            {d.moneyLost && <li>{t.next1930}</li>}
            <li>
              {t.fileAt}{" "}
              <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-brand underline underline-offset-2">
                cybercrime.gov.in <ExternalLink aria-hidden="true" className="size-3.5" />
                <span className="sr-only">{t.newTab}</span>
              </a>
              {t.pasteFrom}
            </li>
            {d.moneyLost && <li>{t.tellBank}</li>}
            <li>{t.block}</li>
          </ol>
          <p className="text-sm text-ink-500">{t.verified}</p>
        </section>

        <section aria-labelledby={`${id}-ev`} className="complaint-no-print flex flex-col gap-3">
          <h3 id={`${id}-ev`} className="text-lg font-medium text-ink-900">
            {t.evidenceTitle}
          </h3>
          <ul className="flex flex-col gap-2">
            {evidenceChecklist(d, t).map((item, i) => (
              <li key={item}>
                <label className="flex items-start gap-3 text-ink-900">
                  <input
                    type="checkbox"
                    className="mt-1 size-4 accent-[var(--brand-600)]"
                    checked={checked.has(i)}
                    onChange={() =>
                      setChecked((prev) => {
                        const n = new Set(prev);
                        if (n.has(i)) n.delete(i);
                        else n.add(i);
                        return n;
                      })
                    }
                  />
                  {item}
                </label>
              </li>
            ))}
          </ul>
        </section>

        <div className="complaint-no-print flex flex-wrap gap-3">
          <Button variant="ghost" onClick={() => setStep(STEP_COUNT - 1)}>
            {t.edit}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setD(EMPTY_DRAFT);
              setChecked(new Set());
              setStep(0);
            }}
          >
            {t.startOver}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-ink-500">
          {t.stepOf(step + 1, STEP_COUNT)}
        </p>
        <div className="flex gap-1" aria-hidden="true">
          {STEPS.map((s, i) => (
            <span key={s} className={cn("h-1.5 flex-1 rounded-full", i <= step ? "bg-brand" : "bg-paper-sunken")} />
          ))}
        </div>
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-medium text-ink-900 outline-none">
          {STEPS[step]}
        </h2>
      </div>

      {step === 0 && (
        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="sr-only">{t.steps[0]}</legend>
          {SCENARIOS.map((s) => (
            <ChoiceCard key={s} name="scenario" checked={d.scenario === s} onChange={() => set("scenario", s)} title={t.scenarios[s].label} hint={t.scenarios[s].hint} />
          ))}
        </fieldset>
      )}

      {step === 1 && (
        <div className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput label={t.date} type="date" value={d.date} onChange={(e) => set("date", e.target.value)} help={t.dateHelp} />
            <TextInput label={t.time} type="time" value={d.time} onChange={(e) => set("time", e.target.value)} />
          </div>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium text-ink-900">{t.howContact}</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {CONTACT_METHODS.map((m) => (
                <ChoiceCard
                  key={m}
                  type="checkbox"
                  name="contact"
                  title={t.contact[m]}
                  checked={d.contactedVia.includes(m)}
                  onChange={() => set("contactedVia", d.contactedVia.includes(m) ? d.contactedVia.filter((x) => x !== m) : [...d.contactedVia, m])}
                />
              ))}
            </div>
          </fieldset>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-5">
          <fieldset className="grid gap-3 sm:grid-cols-2">
            <legend className="mb-2 text-sm font-medium text-ink-900">{t.lostMoneyQ}</legend>
            <ChoiceCard name="money" checked={d.moneyLost === true} onChange={() => set("moneyLost", true)} title={t.yes} hint={t.yesHint} />
            <ChoiceCard name="money" checked={d.moneyLost === false} onChange={() => set("moneyLost", false)} title={t.no} />
          </fieldset>
          {d.moneyLost && (
            <div className="flex flex-col gap-5">
              <TextInput label={t.bank} value={d.bankOrApp} onChange={(e) => set("bankOrApp", e.target.value)} help={t.bankHelp} />
              {d.payments.map((p, i) => (
                <fieldset key={i} className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line p-4">
                  <legend className="px-1 text-sm font-medium text-ink-900">{t.payment(i + 1)}</legend>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextInput label={t.amount} inputMode="decimal" value={p.amount} onChange={(e) => setPayment(i, "amount", e.target.value)} />
                    <TextInput label={t.method} value={p.method} onChange={(e) => setPayment(i, "method", e.target.value)} help={t.methodHelp} />
                    <TextInput label={t.utr} value={p.reference} onChange={(e) => setPayment(i, "reference", e.target.value)} help={t.utrHelp} />
                    <TextInput label={t.paymentDate} type="date" value={p.when} onChange={(e) => setPayment(i, "when", e.target.value)} />
                  </div>
                  <TextInput label={t.paidTo} value={p.toAccount} onChange={(e) => setPayment(i, "toAccount", e.target.value)} />
                  {d.payments.length > 1 && (
                    <Button variant="ghost" className="w-fit" onClick={() => set("payments", d.payments.filter((_, j) => j !== i))}>
                      <Trash2 aria-hidden="true" className="size-4" /> {t.removePayment(i + 1)}
                    </Button>
                  )}
                </fieldset>
              ))}
              {d.payments.length < 10 && (
                <Button variant="secondary" className="w-fit" onClick={() => set("payments", [...d.payments, { ...EMPTY_PAYMENT }])}>
                  <Plus aria-hidden="true" className="size-4" /> {t.addPayment}
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-5">
          <p className="text-ink-700">{t.addWhatever}</p>
          <TextArea label={t.phones} value={d.suspectPhones} onChange={(e) => set("suspectPhones", e.target.value)} maxLength={1000} className="min-h-20" />
          <TextArea label={t.upis} value={d.suspectUpiOrAccounts} onChange={(e) => set("suspectUpiOrAccounts", e.target.value)} maxLength={1000} className="min-h-20" />
          <TextArea label={t.links} value={d.suspectLinks} onChange={(e) => set("suspectLinks", e.target.value)} maxLength={2000} className="min-h-20" />
          <TextArea label={t.otherInfo} value={d.suspectOther} onChange={(e) => set("suspectOther", e.target.value)} maxLength={2000} className="min-h-20" />
        </div>
      )}

      {step === 4 && (
        <div className="flex flex-col gap-4">
          <div className="rounded-[var(--radius-card)] bg-paper-sunken p-4">
            <p className="mb-2 font-medium text-ink-900">{t.helpful}</p>
            <ul className="flex list-disc flex-col gap-1 pl-5 text-ink-700">
              {t.prompts.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
          <TextArea label={t.describe} value={d.description} onChange={(e) => set("description", e.target.value)} maxLength={5000} showCount help={t.describeHelp} />
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-risk-critical">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        {step > 0 && (
          <Button variant="secondary" size="lg" onClick={back}>
            {t.back}
          </Button>
        )}
        <Button size="lg" onClick={next}>
          {step === STEP_COUNT - 1 ? t.create : t.continue}
        </Button>
      </div>

      <p className="inline-flex items-start gap-2 text-sm text-ink-500">
        <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        {t.privacy}
      </p>
    </div>
  );
}
