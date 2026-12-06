"use client";

import { Link2, MessageSquareText, Phone, QrCode, RotateCcw } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Report } from "@/components/report/report";
import { SpiralProgress } from "@/components/report/spiral-progress";
import { Button } from "@/components/ui/button";
import { Dropzone } from "@/components/ui/dropzone";
import { TextArea, TextInput } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import { ErrorState } from "@/components/ui/states";
import type { Assessment } from "@/lib/api/assessment";
import { ApiError, apiPost } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { classifyQr, decodeQrFile, type QrContent } from "./qr";
import { ResultActions } from "./result-actions";
import { SaveReport } from "./save-report";
import { recordCheck } from "@/lib/device-store";
import { pendingStages, stagesFrom } from "./stages";
import { useDict } from "@/components/i18n/use-dict";

type Mode = "link" | "message" | "qr" | "call";
const MODES: Mode[] = ["link", "message", "qr", "call"];

const MESSAGE_CONTEXTS = ["sms", "whatsapp", "email", "job", "loan", "investment", "lottery", "shopping", "payment", "donation", "other"] as const;

const CALLERS = ["bank", "police_or_government", "courier", "telecom", "customer_support", "investment", "employer", "family_or_friend", "other"] as const;
const CALL_REQUESTS = ["otp", "pin_or_password", "card_details", "remote_app", "payment", "personal_documents", "stay_on_call", "video_call"] as const;
const CALL_PRESSURE = ["urgency", "arrest_or_legal_threat", "account_block", "secrecy", "prize"] as const;

function Chips<T extends string>({
  legend,
  options,
  labels,
  selected,
  onToggle,
  multiple,
}: {
  legend: string;
  options: readonly T[];
  labels: Readonly<Record<T, string>>;
  selected: T[];
  onToggle: (v: T) => void;
  multiple?: boolean;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium text-ink-900">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((value) => {
          const label = labels[value];
          const on = selected.includes(value);
          return (
            <label
              key={value}
              className={cn(
                "inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-[0.9375rem] transition-colors",
                "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-[var(--brand-600)]",
                on ? "border-ink-900 bg-ink-900 text-[var(--surface)]" : "border-line-strong bg-surface text-ink-700 hover:text-ink-900",
              )}
            >
              <input
                type={multiple ? "checkbox" : "radio"}
                name={legend}
                className="sr-only"
                checked={on}
                onChange={() => onToggle(value)}
              />
              {label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function modeFrom(value: string | null): Mode {
  return value && (MODES as string[]).includes(value) ? (value as Mode) : "link";
}

/** `fixedMode`: one dedicated check page (/check/link etc.) — no type switcher. */
export function ScamCenter({ fixedMode }: { fixedMode?: Mode } = {}) {
  const params = useSearchParams();
  const [mode, setMode] = useState<Mode>(() => fixedMode ?? modeFrom(params.get("mode")));
  const [url, setUrl] = useState("");
  const t = useDict();
  const c = t.check;
  const [context, setContext] = useState<(typeof MESSAGE_CONTEXTS)[number]>("sms");
  const [text, setText] = useState("");
  const [caller, setCaller] = useState<(typeof CALLERS)[number] | null>(null);
  const [requests, setRequests] = useState<string[]>([]);
  const [pressure, setPressure] = useState<string[]>([]);
  const [callNotes, setCallNotes] = useState("");
  const [qr, setQr] = useState<QrContent | null>(null);
  const [qrError, setQrError] = useState<string | null>(null);

  const [busy, setBusy] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [result, setResult] = useState<Assessment | null>(null);
  const [scanId, setScanId] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (result) resultRef.current?.focus({ preventScroll: false });
  }, [result]);

  const switchMode = (m: Mode) => {
    setMode(m);
    setFieldError(null);
    setError(null);
    const u = new URL(window.location.href);
    u.searchParams.set("mode", m);
    window.history.replaceState(null, "", u);
  };

  const run = async (path: string, body: unknown) => {
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const a = await apiPost<Assessment>(path, body, ac.signal);
      // Every check goes into this device's history (no accounts).
      setScanId(recordCheck(a).id);
      setResult(a);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      const err = e instanceof ApiError ? e : new ApiError("INTERNAL", c.errGeneric, 0);
      if (err.code === "VALIDATION_ERROR") setFieldError(err.message);
      else setError(err);
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setFieldError(null);
    if (mode === "link") {
      if (!url.trim()) return setFieldError(c.errEmptyLink);
      void run("/urls/analyze", { url, context: "link" });
    } else if (mode === "message") {
      if (!text.trim()) return setFieldError(c.errEmptyMessage);
      void run("/messages/analyze", { context, text });
    } else if (mode === "call") {
      if (!caller) return setFieldError(c.errNoCaller);
      if (!requests.length && !pressure.length && !callNotes.trim())
        return setFieldError(c.errNoCallDetail);
      void run("/messages/analyze", {
        context: "call",
        call: { claimed_caller: caller, requests, pressure, description: callNotes },
      });
    } else if (mode === "qr" && qr?.kind === "url") {
      void run("/urls/analyze", { url: qr.value, context: "qr" });
    }
  };

  const reset = () => {
    abortRef.current?.abort();
    setResult(null);
    setError(null);
    setBusy(false);
    setQr(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggle = (list: string[], set: (v: string[]) => void) => (v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <form onSubmit={submit} className="flex flex-col gap-6 lg:col-span-5" noValidate aria-busy={busy}>
        {!fixedMode && (
        <Segmented<Mode>
          layout="grid"
          label={c.whatChecking}
          value={mode}
          onValueChange={switchMode}
          options={[
            { value: "link", label: c.modes.link, icon: Link2 },
            { value: "message", label: c.modes.message, icon: MessageSquareText },
            { value: "qr", label: c.modes.qr, icon: QrCode },
            { value: "call", label: c.modes.call, icon: Phone },
          ]}
        />
        )}

        {mode === "link" && (
          <TextInput
            label={c.linkLabel}
            name="url"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            placeholder="https://"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            error={fieldError ?? undefined}
            help={c.linkHelp}
          />
        )}

        {mode === "message" && (
          <>
            <Chips
              legend={c.whereFrom}
              options={MESSAGE_CONTEXTS}
              labels={c.contexts}
              selected={[context]}
              onToggle={(v) => setContext(v)}
            />
            <TextArea
              label={c.messageLabel}
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={5000}
              showCount
              error={fieldError ?? undefined}
              help={c.messageHelp}
            />
          </>
        )}

        {mode === "call" && (
          <>
            <Chips legend={c.callerLegend} options={CALLERS} labels={c.callers} selected={caller ? [caller] : []} onToggle={(v) => setCaller(v)} />
            <Chips legend={c.requestsLegend} options={CALL_REQUESTS} labels={c.requests} selected={requests as never[]} onToggle={toggle(requests, setRequests)} multiple />
            <Chips legend={c.pressureLegend} options={CALL_PRESSURE} labels={c.pressure} selected={pressure as never[]} onToggle={toggle(pressure, setPressure)} multiple />
            <TextArea
              label={c.callNotes}
              value={callNotes}
              onChange={(e) => setCallNotes(e.target.value)}
              maxLength={2000}
              showCount
            />
            {fieldError && (
              <p role="alert" className="text-sm text-risk-critical">
                {fieldError}
              </p>
            )}
            <p className="text-sm text-ink-500">
              {c.callDisclaimer}
            </p>
          </>
        )}

        {mode === "qr" && (
          <div className="flex flex-col gap-4">
            <Dropzone
              label={c.qrUpload}
              accept={["image/png", "image/jpeg", "image/webp"]}
              maxBytes={8 * 1024 * 1024}
              disclosure={c.qrDisclosure}
              onFile={async (f) => {
                setQr(null);
                setQrError(null);
                setResult(null);
                try {
                  const data = await decodeQrFile(f);
                  if (!data) setQrError(c.qrNotFound);
                  else setQr(classifyQr(data));
                } catch {
                  setQrError(c.qrUnreadable);
                }
              }}
            />
            {qrError && (
              <p role="alert" className="text-sm text-risk-critical">
                {qrError}
              </p>
            )}
            {qr && <QrPreview qr={qr} />}
          </div>
        )}

        {!(mode === "qr" && qr?.kind !== "url") && (
          <Button type="submit" size="lg" loading={busy} className="w-full sm:w-fit">
            {c.submit[mode]}
          </Button>
        )}
      </form>

      <section aria-label={c.resultRegion} className="lg:col-span-7">
        {busy && (
          <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-6" role="status">
            <p className="font-medium text-ink-900">{c.checking}</p>
            <SpiralProgress stages={pendingStages(t)} />
          </div>
        )}
        {error && !busy && (
          <ErrorState
            title={error.code === "RATE_LIMITED" ? c.errRateTitle : c.errTitle}
            body={error.message}
            requestId={error.requestId}
            action={
              error.code !== "RATE_LIMITED" ? (
                <Button variant="secondary" onClick={(e) => submit(e as unknown as FormEvent)}>
                  {c.tryAgain}
                </Button>
              ) : undefined
            }
          />
        )}
        {result && !busy && (
          <div ref={resultRef} tabIndex={-1} className="flex flex-col gap-6 outline-none focus-visible:outline-none">
            <div className="rounded-[var(--radius-card)] border border-line bg-surface p-5">
              <SpiralProgress compact stages={stagesFrom(result, t)} />
            </div>
            <Report assessment={result} />
            <ResultActions assessment={result} />
            {scanId && <SaveReport assessment={result} scanId={scanId} />}
            <Button variant="secondary" onClick={reset} className="w-fit">
              <RotateCcw aria-hidden="true" className="size-4" /> {c.checkAnother}
            </Button>
          </div>
        )}
        {!busy && !error && !result && <HowItWorks />}
      </section>
    </div>
  );
}

function QrPreview({ qr }: { qr: QrContent }) {
  const c = useDict().check;
  return (
    <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5">
      <p className="text-sm font-medium text-ink-500">{c.qrContains}</p>
      {qr.kind === "upi" ? (
        <>
          <p className="font-medium text-ink-900">{c.qrUpi}</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[0.9375rem]">
            {qr.payee && (<><dt className="text-ink-500">{c.qrPaysTo}</dt><dd className="font-mono break-all text-ink-900">{qr.payee}</dd></>)}
            {qr.name && (<><dt className="text-ink-500">{c.qrName}</dt><dd className="text-ink-900">{qr.name}</dd></>)}
            {qr.amount && (<><dt className="text-ink-500">{c.qrAmount}</dt><dd className="text-ink-900">₹{qr.amount}</dd></>)}
            {qr.note && (<><dt className="text-ink-500">{c.qrNote}</dt><dd className="text-ink-900">{qr.note}</dd></>)}
          </dl>
          <p className="rounded-[var(--radius-control)] bg-paper-sunken p-3 text-[0.9375rem] text-ink-900">
            <strong>{c.qrSendsMoney}</strong>
            {qr.name ? c.qrToName(qr.name) : ""}
            {c.qrScamWarning}
          </p>
        </>
      ) : (
        <p className="font-mono text-sm break-all text-ink-900">{qr.value}</p>
      )}
      {qr.kind === "text" && <p className="text-sm text-ink-500">{c.qrText}</p>}
      {qr.kind === "url" && <p className="text-sm text-ink-500">{c.qrUrl}</p>}
    </div>
  );
}

function HowItWorks() {
  const c = useDict().check;
  return (
    <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-6">
      <h2 className="text-lg font-medium text-ink-900">{c.howTitle}</h2>
      <ol className="flex flex-col gap-3 text-ink-700">
        {c.how.map(([head, body]) => (
          <li key={head}>
            <strong className="text-ink-900">{head}</strong> {body}
          </li>
        ))}
      </ol>
      <p className="text-sm text-ink-500">{c.howNote}</p>
    </div>
  );
}
