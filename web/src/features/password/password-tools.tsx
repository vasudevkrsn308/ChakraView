"use client";

import { Check, Copy, Eye, EyeOff, RefreshCw, ShieldCheck } from "lucide-react";
import { useEffect, useId, useState } from "react";
import type { ZxcvbnResult } from "@zxcvbn-ts/core";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { useLang } from "@/components/i18n/lang-context";
import { useDict } from "@/components/i18n/use-dict";
import type { Dict } from "@/i18n/dict";
import { entropyBits, generatePassword, type CharsetOptions } from "./generate";
import { INDIA_WORDS, loadChecker } from "./strength";

const LEVEL_COLORS = ["var(--risk-critical)", "var(--risk-high)", "var(--risk-medium)", "var(--risk-low)", "var(--risk-none)"] as const;

type Unit = "second" | "minute" | "hour" | "day" | "month" | "year";
const UNITS: [Unit, number][] = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
  ["second", 1],
];

/** Time to guess, in the page language (zxcvbn's own text is English only). */
function crackTime(seconds: number, t: Dict["password"]): string {
  if (seconds < 1) return t.instantly;
  if (seconds >= 100 * 31_536_000) return t.centuries;
  for (const [unit, size] of UNITS) {
    if (seconds >= size) return t.duration(unit, Math.round(seconds / size));
  }
  return t.instantly;
}

export function StrengthChecker() {
  const id = useId();
  const t = useDict().password;
  const lang = useLang();
  const [value, setValue] = useState("");
  const [show, setShow] = useState(false);
  const [result, setResult] = useState<ZxcvbnResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!value) return;
    let cancelled = false;
    const t = window.setTimeout(async () => {
      setLoading(true);
      const checker = await loadChecker();
      if (!cancelled) {
        setResult(checker.check(value.slice(0, 128), [...INDIA_WORDS]));
        setLoading(false);
      }
    }, 150);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [value]);

  const shown = value ? result : null;
  const level = shown ? { label: t.levels[shown.score] ?? "", color: LEVEL_COLORS[shown.score] } : null;
  return (
    <section aria-labelledby={`${id}-h`} className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-6">
      <h2 id={`${id}-h`} className="text-xl font-medium text-ink-900">
        {t.checkerTitle}
      </h2>
      <p className="text-ink-700">
        {t.checkerIntro}
      </p>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-pw`} className="text-sm font-medium text-ink-900">
          {t.inputLabel}
        </label>
        <div className="flex gap-2">
          <input
            id={`${id}-pw`}
            type={show ? "text" : "password"}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            data-1p-ignore
            data-lpignore="true"
            aria-describedby={`${id}-result`}
            className="h-11 w-full rounded-[var(--radius-control)] border border-line-strong bg-surface px-3 font-mono text-ink-900"
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? t.hide : t.show}
            aria-pressed={show}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-line-strong text-ink-700 hover:bg-paper-sunken"
          >
            {show ? <EyeOff aria-hidden="true" className="size-5" /> : <Eye aria-hidden="true" className="size-5" />}
          </button>
        </div>
      </div>

      <div id={`${id}-result`} aria-live="polite" className="flex flex-col gap-3">
        {value && loading && !shown && <p className="text-sm text-ink-500">{t.loading}</p>}
        {shown && level && (
          <>
            <div className="flex items-center gap-3">
              <div className="flex flex-1 gap-1" aria-hidden="true">
                {LEVEL_COLORS.map((c, i) => (
                  <span
                    key={c}
                    className="h-2 flex-1 rounded-full bg-paper-sunken transition-colors"
                    style={i <= shown.score ? { background: level.color } : undefined}
                  />
                ))}
              </div>
              <span className="font-medium" style={{ color: level.color }}>
                {level.label}
              </span>
            </div>
            <p className="text-ink-700">
              {t.guessIn}{" "}
              <strong className="text-ink-900">{crackTime(shown.crackTimes.offlineSlowHashingXPerSecond.seconds, t)}</strong>
              {t.guessInEnd}
            </p>
            {/* The library's advice is English-only; other languages get our own tip instead. */}
            {lang === "en" && shown.feedback.warning && <p className="font-medium text-ink-900">{shown.feedback.warning}</p>}
            {lang !== "en" && shown.score < 3 && <p className="font-medium text-ink-900">{t.weakTip}</p>}
            {lang === "en" && shown.feedback.suggestions.length > 0 && (
              <ul className="flex list-disc flex-col gap-1 pl-5 text-ink-700">
                {shown.feedback.suggestions.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
      <p className="text-sm text-ink-500">
        {t.checkerNote}
      </p>
    </section>
  );
}

export function PasswordGenerator() {
  const id = useId();
  const t = useDict().password;
  const [length, setLength] = useState(16);
  const [opts, setOpts] = useState<CharsetOptions>({ lower: true, upper: true, digits: true, symbols: true });
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const regenerate = (len = length, o = opts) => {
    try {
      setPassword(generatePassword(len, o));
      setError(null);
    } catch (e) {
      setPassword("");
      setError(e instanceof Error && e.message === "NO_CHARSETS" ? t.errNoCharsets : e instanceof Error && e.message === "TOO_SHORT" ? t.errTooShort : t.errCreate);
    }
    setCopied(false);
  };

  // Generated on the client only, after mount (crypto isn't available during prerender).
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => regenerate(), []); // eslint-disable-line react-hooks/exhaustive-deps

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError(t.errCopy);
    }
  };

  const toggle = (k: keyof CharsetOptions) => {
    const next = { ...opts, [k]: !opts[k] };
    setOpts(next);
    regenerate(length, next);
  };

  const bits = entropyBits(length, opts);
  return (
    <section aria-labelledby={`${id}-h`} className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-6">
      <h2 id={`${id}-h`} className="text-xl font-medium text-ink-900">
        {t.genTitle}
      </h2>
      <p className="text-ink-700">{t.genIntro}</p>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <output
          aria-live="polite"
          aria-label={t.generated}
          className="min-h-12 flex-1 rounded-[var(--radius-control)] border border-line-strong bg-paper-sunken px-3 py-3 font-mono text-lg break-all text-ink-900"
        >
          {password || " "}
        </output>
        <div className="flex gap-2">
          <Button onClick={copy} disabled={!password} aria-label={t.copyLabel}>
            {copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
            {copied ? t.copied : t.copy}
          </Button>
          <Button variant="secondary" onClick={() => regenerate()} aria-label={t.newLabel}>
            <RefreshCw aria-hidden="true" className="size-4" /> {t.new}
          </Button>
        </div>
      </div>
      {error && (
        <p role="alert" className="text-sm text-risk-critical">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-len`} className="flex items-center justify-between text-sm font-medium text-ink-900">
          <span>{t.length}</span>
          <span className="tabular-nums">{t.chars(length)}</span>
        </label>
        <input
          id={`${id}-len`}
          type="range"
          min={8}
          max={64}
          value={length}
          onChange={(e) => {
            const n = Number(e.target.value);
            setLength(n);
            regenerate(n, opts);
          }}
          className="accent-[var(--brand-600)]"
        />
      </div>
      <fieldset className="flex flex-wrap gap-x-5 gap-y-2">
        <legend className="mb-2 text-sm font-medium text-ink-900">{t.include}</legend>
        {(
          [
            ["upper", t.upper],
            ["lower", t.lower],
            ["digits", t.digits],
            ["symbols", t.symbols],
          ] as const
        ).map(([k, label]) => (
          <label key={k} className="inline-flex min-h-10 items-center gap-2 text-ink-900">
            <input type="checkbox" checked={opts[k]} onChange={() => toggle(k)} className="size-4 accent-[var(--brand-600)]" />
            {label}
          </label>
        ))}
      </fieldset>
      <p className={cn("inline-flex items-center gap-2 text-sm", bits >= 70 ? "text-risk-none" : "text-ink-700")}>
        <ShieldCheck aria-hidden="true" className="size-4" />
        {t.bits(bits, bits >= 70 ? "excellent" : bits >= 50 ? "good" : "short")}
      </p>
      <p className="text-sm text-ink-500">{t.saveTip}</p>
    </section>
  );
}
