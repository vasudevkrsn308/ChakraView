"use client";

import { FileImage, Link2, MessageSquareText, Phone, QrCode, RotateCcw } from "lucide-react";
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
import { SaveReport } from "./save-report";
import { PENDING_STAGES, stagesFrom } from "./stages";

type Mode = "link" | "message" | "qr" | "call" | "screenshot";
const MODES: Mode[] = ["link", "message", "qr", "call", "screenshot"];

const MESSAGE_CONTEXTS = [
  ["sms", "SMS"],
  ["whatsapp", "WhatsApp"],
  ["email", "Email"],
  ["job", "Job offer"],
  ["loan", "Loan offer"],
  ["investment", "Investment"],
  ["lottery", "Prize / lottery"],
  ["shopping", "Shopping"],
  ["payment", "Payment request"],
  ["donation", "Donation"],
  ["other", "Something else"],
] as const;

const CALLERS = [
  ["bank", "A bank or UPI app"],
  ["police_or_government", "Police, CBI, customs or government"],
  ["courier", "A courier or delivery company"],
  ["telecom", "Phone company (SIM, TRAI)"],
  ["customer_support", "Customer support for a shop or app"],
  ["investment", "Investment or trading adviser"],
  ["employer", "A company offering a job"],
  ["family_or_friend", "Someone saying they're family or a friend"],
  ["other", "Someone else"],
] as const;
const CALL_REQUESTS = [
  ["otp", "Share an OTP"],
  ["pin_or_password", "Tell a PIN or password"],
  ["card_details", "Give card details"],
  ["remote_app", "Install an app (AnyDesk, etc.)"],
  ["payment", "Pay or transfer money"],
  ["personal_documents", "Share Aadhaar, PAN or bank details"],
  ["stay_on_call", "Stay on the call / not hang up"],
  ["video_call", "Join a video call"],
] as const;
const CALL_PRESSURE = [
  ["urgency", "Rushed me"],
  ["arrest_or_legal_threat", "Threatened arrest or legal action"],
  ["account_block", "Threatened to block my account or SIM"],
  ["secrecy", "Told me to keep it secret"],
  ["prize", "Said I won something"],
] as const;

function Chips<T extends string>({
  legend,
  options,
  selected,
  onToggle,
  multiple,
}: {
  legend: string;
  options: readonly (readonly [T, string])[];
  selected: T[];
  onToggle: (v: T) => void;
  multiple?: boolean;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium text-ink-900">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([value, label]) => {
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

export function ScamCenter() {
  const params = useSearchParams();
  const [mode, setMode] = useState<Mode>(() => modeFrom(params.get("mode")));
  const [url, setUrl] = useState("");
  const [context, setContext] = useState<(typeof MESSAGE_CONTEXTS)[number][0]>("sms");
  const [text, setText] = useState("");
  const [caller, setCaller] = useState<(typeof CALLERS)[number][0] | null>(null);
  const [requests, setRequests] = useState<string[]>([]);
  const [pressure, setPressure] = useState<string[]>([]);
  const [callNotes, setCallNotes] = useState("");
  const [qr, setQr] = useState<QrContent | null>(null);
  const [qrError, setQrError] = useState<string | null>(null);

  const [busy, setBusy] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [result, setResult] = useState<Assessment | null>(null);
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
      setResult(await apiPost<Assessment>(path, body, ac.signal));
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      const err = e instanceof ApiError ? e : new ApiError("INTERNAL", "Something went wrong. Please try again.", 0);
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
      if (!url.trim()) return setFieldError("Please paste the link you want to check.");
      void run("/urls/analyze", { url, context: "link" });
    } else if (mode === "message") {
      if (!text.trim()) return setFieldError("Please paste the message you received.");
      void run("/messages/analyze", { context, text });
    } else if (mode === "call") {
      if (!caller) return setFieldError("Choose who the caller said they were.");
      if (!requests.length && !pressure.length && !callNotes.trim())
        return setFieldError("Tell us at least one thing the caller asked for or said.");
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
        <Segmented<Mode>
          layout="grid"
          label="What are you checking?"
          value={mode}
          onValueChange={switchMode}
          options={[
            { value: "link", label: "Link", icon: Link2 },
            { value: "message", label: "Message", icon: MessageSquareText },
            { value: "qr", label: "QR code", icon: QrCode },
            { value: "call", label: "Call", icon: Phone },
            { value: "screenshot", label: "Screenshot", icon: FileImage },
          ]}
        />

        {mode === "link" && (
          <TextInput
            label="Paste the link"
            name="url"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            placeholder="https://"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            error={fieldError ?? undefined}
            help="We never open the link. We look at the address itself and check it against threat lists."
          />
        )}

        {mode === "message" && (
          <>
            <Chips
              legend="Where did it come from?"
              options={MESSAGE_CONTEXTS}
              selected={[context]}
              onToggle={(v) => setContext(v)}
            />
            <TextArea
              label="Paste the message"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={5000}
              showCount
              error={fieldError ?? undefined}
              help="Paste it exactly as you got it. We don't store it."
            />
          </>
        )}

        {mode === "call" && (
          <>
            <Chips legend="Who did the caller say they were?" options={CALLERS} selected={caller ? [caller] : []} onToggle={(v) => setCaller(v)} />
            <Chips legend="What did they ask you to do? (choose all that apply)" options={CALL_REQUESTS} selected={requests as never[]} onToggle={toggle(requests, setRequests)} multiple />
            <Chips legend="How did they pressure you? (optional)" options={CALL_PRESSURE} selected={pressure as never[]} onToggle={toggle(pressure, setPressure)} multiple />
            <TextArea
              label="Anything else they said (optional)"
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
              We can&apos;t listen to or identify calls. This checks what you tell us against common phone-scam patterns.
            </p>
          </>
        )}

        {mode === "qr" && (
          <div className="flex flex-col gap-4">
            <Dropzone
              label="Upload a photo or screenshot of the QR code"
              accept={["image/png", "image/jpeg", "image/webp"]}
              maxBytes={8 * 1024 * 1024}
              disclosure="The QR code is read on your device. The image is never uploaded. Only a web address inside it is sent for checking."
              onFile={async (f) => {
                setQr(null);
                setQrError(null);
                setResult(null);
                try {
                  const data = await decodeQrFile(f);
                  if (!data) setQrError("We couldn't find a QR code in that image. Try a sharper, closer photo.");
                  else setQr(classifyQr(data));
                } catch {
                  setQrError("We couldn't read that image. Try a PNG or JPEG photo.");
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

        {mode === "screenshot" && (
          <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-dashed border-line-strong bg-surface p-5">
            <h2 className="font-medium text-ink-900">Screenshot checks are coming soon</h2>
            <p className="text-ink-700">
              Reading text from screenshots needs our AI service, which isn&apos;t switched on yet. For now, copy the text
              from the chat or SMS and check it as a message.
            </p>
            <Button variant="secondary" className="w-fit" onClick={() => switchMode("message")}>
              Check a message instead
            </Button>
          </div>
        )}

        {mode !== "screenshot" && !(mode === "qr" && qr?.kind !== "url") && (
          <Button type="submit" size="lg" loading={busy} className="w-full sm:w-fit">
            {mode === "link" ? "Check this link" : mode === "qr" ? "Check this web address" : mode === "call" ? "Check this call" : "Check this message"}
          </Button>
        )}
      </form>

      <section aria-label="Result" className="lg:col-span-7">
        {busy && (
          <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-6" role="status">
            <p className="font-medium text-ink-900">Checking…</p>
            <SpiralProgress stages={PENDING_STAGES} />
          </div>
        )}
        {error && !busy && (
          <ErrorState
            title={error.code === "RATE_LIMITED" ? "Please wait a moment" : "We couldn't run this check"}
            body={error.message}
            requestId={error.requestId}
            action={
              error.code !== "RATE_LIMITED" ? (
                <Button variant="secondary" onClick={(e) => submit(e as unknown as FormEvent)}>
                  Try again
                </Button>
              ) : undefined
            }
          />
        )}
        {result && !busy && (
          <div ref={resultRef} tabIndex={-1} className="flex flex-col gap-6 outline-none focus-visible:outline-none">
            <div className="rounded-[var(--radius-card)] border border-line bg-surface p-5">
              <SpiralProgress compact stages={stagesFrom(result)} />
            </div>
            <Report assessment={result} />
            <SaveReport scanId={result.id} />
            <Button variant="secondary" onClick={reset} className="w-fit">
              <RotateCcw aria-hidden="true" className="size-4" /> Check something else
            </Button>
          </div>
        )}
        {!busy && !error && !result && <HowItWorks />}
      </section>
    </div>
  );
}

function QrPreview({ qr }: { qr: QrContent }) {
  return (
    <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5">
      <p className="text-sm font-medium text-ink-500">This QR code contains</p>
      {qr.kind === "upi" ? (
        <>
          <p className="font-medium text-ink-900">A UPI payment request</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[0.9375rem]">
            {qr.payee && (<><dt className="text-ink-500">Pays to</dt><dd className="font-mono break-all text-ink-900">{qr.payee}</dd></>)}
            {qr.name && (<><dt className="text-ink-500">Name shown</dt><dd className="text-ink-900">{qr.name}</dd></>)}
            {qr.amount && (<><dt className="text-ink-500">Amount</dt><dd className="text-ink-900">₹{qr.amount}</dd></>)}
            {qr.note && (<><dt className="text-ink-500">Note</dt><dd className="text-ink-900">{qr.note}</dd></>)}
          </dl>
          <p className="rounded-[var(--radius-control)] bg-paper-sunken p-3 text-[0.9375rem] text-ink-900">
            <strong>Scanning this will send money</strong>{qr.name ? ` to ${qr.name}` : ""}. If someone sent you this QR
            code so you can <em>receive</em> money, prize or a refund, it is a scam. You never scan to receive.
          </p>
        </>
      ) : (
        <p className="font-mono text-sm break-all text-ink-900">{qr.value}</p>
      )}
      {qr.kind === "text" && <p className="text-sm text-ink-500">This is plain text, not a link or payment. Nothing to open.</p>}
      {qr.kind === "url" && <p className="text-sm text-ink-500">We haven&apos;t opened it. Check it below before you do.</p>}
    </div>
  );
}

function HowItWorks() {
  return (
    <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-6">
      <h2 className="text-lg font-medium text-ink-900">How a check works</h2>
      <ol className="flex flex-col gap-3 text-ink-700">
        <li><strong className="text-ink-900">1. Structure.</strong> We read the address or message for tricks like look-alike bank names.</li>
        <li><strong className="text-ink-900">2. Reputation.</strong> Links are checked against threat lists (being connected).</li>
        <li><strong className="text-ink-900">3. Scam patterns.</strong> We look for patterns from real Indian scams: OTP requests, KYC threats, fake jobs, &quot;digital arrest&quot; and more.</li>
        <li><strong className="text-ink-900">4. AI interpretation.</strong> A second opinion in plain language (coming soon).</li>
      </ol>
      <p className="text-sm text-ink-500">
        Every result shows its evidence and what we couldn&apos;t check. We never say something is &quot;100% safe&quot;.
      </p>
    </div>
  );
}
