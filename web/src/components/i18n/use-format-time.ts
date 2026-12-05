"use client";

import { formatTime } from "@/components/report/risk-meta";
import { HTML_LANG } from "@/i18n/config";
import { useLang } from "./lang-context";

/** formatTime in the current page language. */
export function useFormatTime(): (iso: string) => string {
  const lang = useLang();
  return (iso) => formatTime(iso, HTML_LANG[lang]);
}
