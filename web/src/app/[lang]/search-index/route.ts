import { guidesFor } from "@/content/guides";
import { lessonsFor } from "@/content/lessons";
import { isLang, LANGS } from "@/i18n/config";

/**
 * Small, prebuilt search list for the global search: titles and one-line summaries of guides and
 * lessons in one language (the full texts are ~370 KB, too heavy to ship to every page).
 */
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang = isLang(raw) ? raw : "en";
  const items = [
    ...guidesFor(lang).map((g) => ({ kind: "guide" as const, title: g.title, text: g.short, href: `/guides/${g.slug}` })),
    ...lessonsFor(lang).map((l) => ({ kind: "lesson" as const, title: l.title, text: l.summary, href: `/learn/${l.slug}` })),
  ];
  return Response.json(items, { headers: { "Cache-Control": "public, max-age=3600" } });
}
