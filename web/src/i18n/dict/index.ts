import type { Lang } from "../config";
import { en } from "./en";
import { hi } from "./hi";
import { mr } from "./mr";
import { bn } from "./bn";
import { ta } from "./ta";
import { te } from "./te";
import { gu } from "./gu";
import type { Widen } from "./types";

export type Dict = Widen<typeof en>;

/** One complete dictionary per language in LANGS (config.ts). */
const DICTS: Record<Lang, Dict> = { en, hi, mr, bn, ta, te, gu };

export function getDict(lang: Lang): Dict {
  return DICTS[lang];
}
