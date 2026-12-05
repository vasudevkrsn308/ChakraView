/**
 * Site languages (owner decision 2026-12-05): English, Hindi, Marathi, Bengali, Tamil, Telugu,
 * Gujarati. English keeps plain addresses (/check); every other language is prefixed (/hi/check).
 *
 * A language moves through three lists:
 *  - ALL_LANGS:    planned.
 *  - LANGS:        has a complete dictionary, so its pages are built and reachable (for review).
 *  - LIVE_LANGS:   fully translated (pages, guides, lessons, check results) and reviewed; shown in
 *                  the language switch. Visitors never get a half-translated language.
 */
export const ALL_LANGS = ["en", "hi", "mr", "bn", "ta", "te", "gu"] as const;
export type AnyLang = (typeof ALL_LANGS)[number];

export const LANGS = ["en", "hi", "mr", "bn", "ta", "te", "gu"] as const satisfies readonly AnyLang[];
export type Lang = (typeof LANGS)[number];

export const LIVE_LANGS: readonly Lang[] = ["en", "hi", "mr", "bn", "ta", "te", "gu"];
export const DEFAULT_LANG: Lang = "en";

export function isLang(v: unknown): v is Lang {
  return typeof v === "string" && (LANGS as readonly string[]).includes(v);
}

const PREFIX = new RegExp(`^/(${ALL_LANGS.join("|")})(?=/|\\?|#|$)`);

/** Removes a leading language segment (/hi, /en, ...) from a path. */
export function stripLang(path: string): string {
  const m = PREFIX.exec(path);
  if (!m) return path;
  const rest = path.slice(m[0].length);
  return rest === "" ? "/" : rest.startsWith("/") ? rest : `/${rest}`;
}

/** The address of `path` (starting with "/") in `lang`. External, hash and /api links pass through. */
export function localePath(lang: Lang, path: string): string {
  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/api/")) return path;
  const bare = stripLang(path);
  if (lang === DEFAULT_LANG) return bare;
  if (bare === "/") return `/${lang}`;
  if (bare.startsWith("/?") || bare.startsWith("/#")) return `/${lang}${bare.slice(1)}`;
  return `/${lang}${bare}`;
}

/** Each language's own name, as shown in the switch. */
export const LANG_NAME: Record<AnyLang, string> = {
  en: "English",
  hi: "हिन्दी",
  mr: "मराठी",
  bn: "বাংলা",
  ta: "தமிழ்",
  te: "తెలుగు",
  gu: "ગુજરાતી",
};

export const HTML_LANG: Record<AnyLang, string> = {
  en: "en-IN",
  hi: "hi-IN",
  mr: "mr-IN",
  bn: "bn-IN",
  ta: "ta-IN",
  te: "te-IN",
  gu: "gu-IN",
};

export const OG_LOCALE: Record<AnyLang, string> = {
  en: "en_IN",
  hi: "hi_IN",
  mr: "mr_IN",
  bn: "bn_IN",
  ta: "ta_IN",
  te: "te_IN",
  gu: "gu_IN",
};
