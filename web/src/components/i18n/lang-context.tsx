"use client";

import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_LANG, localePath, type Lang } from "@/i18n/config";

const LangContext = createContext<Lang>(DEFAULT_LANG);

export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export function useLang(): Lang {
  return useContext(LangContext);
}

/** `localePath` bound to the current language, for router.push/replace and built URLs. */
export function useLocalePath(): (path: string) => string {
  const lang = useLang();
  return (path) => localePath(lang, path);
}
