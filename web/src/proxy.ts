import { NextResponse, type NextRequest } from "next/server";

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

export const config = { matcher: "/api/v1/:path*" };
