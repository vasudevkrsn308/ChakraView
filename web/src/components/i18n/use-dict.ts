"use client";

import { getDict, type Dict } from "@/i18n/dict";
import { useLang } from "./lang-context";

/** The dictionary for the page's language, in client components. */
export function useDict(): Dict {
  return getDict(useLang());
}
