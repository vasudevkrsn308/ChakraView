import path from "node:path";
import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
// Server-only: where the FastAPI service listens. Never expose via NEXT_PUBLIC_*.
const apiInternalUrl = (process.env.API_INTERNAL_URL ?? "http://localhost:8000").replace(/\/$/, "");

/**
 * Content-Security-Policy (ARCHITECTURE.md §7.4).
 * Pages are statically prerendered, so per-request nonces are not possible (see Next's CSP guide).
 * Scripts are limited to same-origin + inline (Next's flight data and our pre-paint intro script).
 * XSS defence relies on React escaping and the AGENTS.md ban on rendering user HTML.
 * Revisit: nonce-based CSP for dynamic (authenticated) routes.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "media-src 'self'",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "worker-src 'self' blob:",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    // Camera is opened per-page later (QR scanner) by overriding this header on that route.
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
  ...(isDev
    ? []
    : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Branded 404 for addresses that match no route (app/global-not-found.tsx).
  experimental: { globalNotFound: true },
  // Dev-only badge: keep it off the sidebar's collapse button (bottom-left).
  devIndicators: { position: "bottom-right" },
  partialPrefetching: true,
  poweredByHeader: false,
  turbopack: {
    // The web app is self-contained in web/. (The repo root also has a small package.json
    // for Neon's neon.ts tooling, which otherwise confuses root detection.)
    root: path.join(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async rewrites() {
    // Same-origin API: the browser only ever talks to this app (ARCHITECTURE.md §1).
    return [{ source: "/api/v1/:path*", destination: `${apiInternalUrl}/api/v1/:path*` }];
  },
};

export default nextConfig;
