import { NextResponse, type NextRequest } from "next/server";
import { GUIDES } from "@/content/guides";
import { LESSONS } from "@/content/lessons";
import { LANGS } from "@/i18n/config";

/**
 * Runs before /api/v1/* is forwarded to the FastAPI service (security review 2026-12-05).
 *
 * Visitors can send any X-Forwarded-For they like, and Next's rewrite proxy passes it through
 * unchanged, which let people dodge per-IP rate limits. So:
 *  1. Remove every client-supplied address header.
 *  2. If the hosting platform provides a trustworthy client-IP header (CLIENT_IP_HEADER, e.g.
 *     "x-real-ip" where the platform overwrites it at the edge), copy it into x-cv-client-ip.
 *  3. Prove the header came from this server with the PROXY_SHARED_SECRET the API also knows.
 * Locally (no secret), the API falls back to the socket address.
 */
const STRIP = ["x-forwarded-for", "x-real-ip", "forwarded", "x-cv-client-ip", "x-cv-proxy-auth"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!pathname.startsWith("/api/")) return routeLanguage(request);

  const headers = new Headers(request.headers);
  const platformHeader = process.env.CLIENT_IP_HEADER?.toLowerCase();
  const platformIp = platformHeader ? request.headers.get(platformHeader)?.split(",")[0]?.trim() : undefined;
  for (const h of STRIP) headers.delete(h);

  const secret = process.env.PROXY_SHARED_SECRET;
  if (secret) {
    headers.set("x-cv-proxy-auth", secret);
    if (platformIp) headers.set("x-cv-client-ip", platformIp);
  }
  return NextResponse.next({ request: { headers } });
}

/**
 * Languages (i18n/config.ts). Pages live in app/[lang]/. English keeps plain addresses: "/check"
 * is served by /en/check behind the scenes; other languages are prefixed ("/hi/...", "/ta/...").
 * Prefixed paths (including "/en/...", which Next may pass back through here after the rewrite)
 * are served as they are, so the rewrite can never loop.
 */
function routeLanguage(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1] ?? "";
  const hasLang = (LANGS as readonly string[]).includes(first);
  const bare = hasLang ? pathname.slice(first.length + 1) || "/" : pathname;
  const url = request.nextUrl.clone();
  if (isAccountPath(bare) && !request.cookies.has("cv_session")) {
    // Signed-out visitors never get account pages, not even their loading shell. This only checks
    // that a session cookie exists; the API still validates it on every request, and the page's
    // own guard handles a cookie that has expired.
    url.pathname = `${hasLang && first !== "en" ? `/${first}` : ""}/login`;
    url.search = `?next=${encodeURIComponent(bare + request.nextUrl.search)}`;
    return NextResponse.redirect(url);
  }
  if (isUnknownContent(bare)) {
    // Prerendered pages stream their shell before the slug is checked, so an unknown guide or
    // lesson would answer 200. Send it to a path that doesn't exist to get a real 404.
    url.pathname = `/${hasLang ? first : "en"}/_not-found-content`;
    return NextResponse.rewrite(url);
  }
  if (hasLang) return NextResponse.next();
  url.pathname = `/en${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

/** Pages that belong to a signed-in account (the free checks never do). */
const ACCOUNT_PREFIXES = ["/dashboard", "/settings", "/notifications", "/profile"];
function isAccountPath(path: string): boolean {
  return ACCOUNT_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
}

const GUIDE_SLUGS =new Set(GUIDES.map((g) => g.slug));
const LESSON_SLUGS = new Set([...LESSONS.map((l) => l.slug), "practice"]);

/** /guides/<slug> or /learn/<slug> where the slug isn't real content. */
function isUnknownContent(path: string): boolean {
  const m = /^\/(guides|learn)\/([^/]+)\/?$/.exec(path);
  if (!m) return false;
  return m[1] === "guides" ? !GUIDE_SLUGS.has(m[2] ?? "") : !LESSON_SLUGS.has(m[2] ?? "");
}

export const config = {
  // API calls, plus every page. Skips Next internals and files with an extension (images,
  // video, robots.txt, sitemap.xml, favicons).
  matcher: ["/api/v1/:path*", "/((?!_next/|api/|.*\\..*).*)"],
};
