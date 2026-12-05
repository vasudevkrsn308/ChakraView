import type { Lang } from "../config";
import { en } from "./en";
import { hi } from "./hi";
import { mr } from "./mr";
import type { Widen } from "./types";

export type Dict = Widen<typeof en>;

/** One complete dictionary per language in LANGS (config.ts). */
const DICTS: Record<Lang, Dict> = { en, hi, mr };

export function getDict(lang: Lang): Dict {
  return DICTS[lang];
}
