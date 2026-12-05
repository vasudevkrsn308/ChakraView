import { DEFAULT_LANG, isLang, type Lang } from "./config";
import { getDict, type Dict } from "./dict";

/** In server components: the page's language from its `params`. */
export async function langOf(params: Promise<{ lang: string }>): Promise<Lang> {
  const { lang } = await params;
  return isLang(lang) ? lang : DEFAULT_LANG;
}

/** In server components: the dictionary for the page's language. */
export async function dictOf(params: Promise<{ lang: string }>): Promise<Dict> {
  return getDict(await langOf(params));
}
