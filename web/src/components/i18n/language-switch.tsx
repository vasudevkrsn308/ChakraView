"use client";

import { Languages } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { HTML_LANG, isLang, LANG_NAME, LIVE_LANGS, localePath, stripLang, type Lang } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { useLang } from "./lang-context";
import { useDict } from "./use-dict";

/**
 * Language picker: the same page in another language. Lists live languages only, plus the
 * current one (so a page reached by a direct /hi link still shows where you are).
 * Hidden while English is the only live language.
 */
export function LanguageSwitch({
  variant = "compact",
  onChosen,
}: {
  variant?: "compact" | "full";
  /** Called after a new language is picked (e.g. to close the phone menu). */
  onChosen?: () => void;
}) {
  const lang = useLang();
  const t = useDict();
  const router = useRouter();
  const pathname = usePathname();
  const options: Lang[] = LIVE_LANGS.includes(lang) ? [...LIVE_LANGS] : [...LIVE_LANGS, lang];
  if (options.length < 2) return null;

  const go = (next: string) => {
    if (!isLang(next) || next === lang) return;
    const search = typeof window !== "undefined" ? window.location.search : "";
    onChosen?.();
    router.push(localePath(next, stripLang(pathname) + search));
  };

  return (
    <label
      className={cn(
        "inline-flex items-center gap-2 rounded-[var(--radius-control)] font-medium text-ink-700",
        variant === "compact" ? "h-10 px-2 text-[0.9375rem]" : "h-12 border border-line-strong px-3 text-base text-ink-900",
      )}
    >
      <Languages aria-hidden="true" className="size-5" />
      <span className="sr-only">{t.header.language}</span>
      <select
        value={lang}
        onChange={(e) => go(e.target.value)}
        className="cursor-pointer bg-transparent text-inherit outline-none"
      >
        {options.map((l) => (
          <option key={l} value={l} lang={HTML_LANG[l]}>
            {LANG_NAME[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
