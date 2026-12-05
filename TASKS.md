# ChakraView — Implementation Plan & Progress

Legend: ☐ todo · ◐ in progress · ☑ done · ⛔ blocked
Each task lists its completion check. The app must run after every phase.

## Phase 1 — Repository inspection ☑
☑ Repository inspected: empty greenfield folder (2026-12-04).
☑ Brand assets located and copied to `assets/brand/` (intro video 1920×1080, 10 s, H.264, no audio; logo photo 736×859).
☑ Local tooling: Node 26.13, npm 11.20, Python 3.13.14, uv 0.13.6, git 2.56. **Missing:** Docker, PostgreSQL, Redis, ffmpeg.

## Phase 2 — Documentation ☑
☑ PRD.md · ☑ DESIGN.md · ☑ ARCHITECTURE.md · ☑ DATABASE.md · ☑ API.md · ☑ AGENTS.md · ☑ TASKS.md · ☑ MEMORY.md (drafts)
☑ Owner approved all defaults (2026-12-04).

## Phase 3 — Foundations (web + api skeleton, design system) ◐
Status 2026-12-04 (c): Python unblocked via signed interpreter. **API: ruff clean, pyright strict 0 errors, pytest 22/22** (health, error envelope, request id, 413 body limit, rate limiter on memory + fakeredis Lua, model import, migration↔model parity via Alembic offline SQL, UUIDv7). End-to-end through web proxy verified (`/api/v1/health/live` 200; `/ready` 503 "degraded" with no DB/Redis; 413 on oversized body). 3.9 ☑ · 3.11 ☑ (Redis path tested with fakeredis; real Redis pending Docker) · 3.10 ◐ (offline-verified; live `alembic upgrade head` + `alembic check` pending Postgres).
Status 2026-12-04 (b): 3.6 ☑ core components (Button, TextInput/TextArea with Field, Segmented, Dropzone, Dialog/Sheet, Tabs, Tooltip, Badge, Toast, EmptyState, ErrorState, Skeleton) · 3.7 ☑ report components (RiskBanner ×6 classes, SpiralProgress, EvidenceList, ProviderStrip, RecommendationPanel, LimitationsNote, Report) in dev-only `/dev/gallery` with fictional `.test` fixtures (404 in production) · 3.8 ☐ app shells · 3.9 ◐ FastAPI app written (config, JSON logging with redaction, error envelope, request id, body limits, `/health/live`, `/health/ready`) + tests written, **not run: Windows Application Control blocks the venv's python.exe** · 3.10 ◐ models + hand-written Alembic baseline (users, sessions, auth_tokens, user_preferences, audit_events), not run (needs Postgres + Python) · 3.11 ◐ Redis sliding-window limiter + memory fallback + tests, not run · 3.12 ☑ `/api/v1/*` rewrite proxy, CSP + security headers (verified by E2E). Web E2E: **26/26 pass** (intro, axe WCAG 2.2 AA light+dark on home and gallery, headers, no horizontal scroll at 360 px) on Edge desktop + mobile; lint, typecheck, `next build` clean.
Status 2026-12-04 (a): 3.1 ◐ (git, `.gitignore`, `.env.example`, compose file written; **not yet run: Docker not installed**) · 3.2 ☑ (Next.js 16.5, React 19.3, Tailwind 4.3, TS strict; lint + typecheck + `next build` pass) · 3.3 ◐ (tokens, Plex/Instrument fonts, light/night via system or `data-theme`; senior mode not yet) · 3.4 ☑ (cut-out PNGs, traced SVG mark, favicon, apple icon; OG image still to do) · 3.5 ☑ (intro + fallbacks; 14/14 Playwright tests pass on Edge desktop + mobile; web-optimised re-encode still to do).

| # | Task | Files | Done when |
|---|---|---|---|
| 3.1 | git init, `.gitignore`, `.env.example`, `infra/docker-compose.yml` (Postgres, Redis) | root, infra/ | `docker compose up` gives healthy db+redis |
| 3.2 | Scaffold `web/` (Next.js, TS strict, Tailwind v4, ESLint, Prettier) | web/ | `npm run dev`, `lint`, `typecheck` pass |
| 3.3 | Tokens + fonts + theme (light/night/senior) | web/src/styles, layout | tokens page renders both themes, contrast checked |
| 3.4 | Brand marks: background-removed raster + SVG trace (owner approves), favicon, OG image | web/public/brand | owner sign-off |
| 3.5 | Intro sequence (DESIGN §3) incl. fallbacks, skip, reduced motion, once-per-browser; web-optimised video | web/src/features/intro | Playwright: plays once, skip works, reduced-motion skips, error fallback |
| 3.6 | Core components: Button, Input, Textarea, Segmented, Dropzone, Dialog/Sheet, Tabs, Tooltip, Badge, Toast, EmptyState, ErrorState, Skeleton | web/src/components/ui | component gallery route (dev only) + axe clean |
| 3.7 | Report components: RiskBanner, SpiralProgress, EvidenceList, ProviderStrip, RecommendationPanel, LimitationsNote | web/src/components/report | rendered with fixture Assessment in gallery, all 6 classes |
| 3.8 | App shells: public layout (nav, footer), app layout (sidebar/bottom tabs), responsive | web/src/app | 360/768/1280 screenshots reviewed |
| 3.9 | Scaffold `api/` (uv, FastAPI, settings, structlog, error handler, request id, health) | api/ | `pytest` green, `/health/live` 200 |
| 3.10 | DB layer + Alembic baseline (users, sessions, auth_tokens, preferences, audit_events) | api/app/core, alembic | `alembic upgrade head` on compose db |
| 3.11 | Redis rate limiter + dev fallback | api/app/core/ratelimit.py | unit tests incl. window edges |
| 3.12 | Next.js → API proxy, CSP/security headers | web/next.config | headers verified, `/api/v1/health/live` via web |

## Progress 2026-12-04 (d): first usable product slice ◐
- ☑ **7.1 Risk engine** (pure; provider matches dominate; honest "unable to verify"; confidence drops per gap)
- ☑ **7.2 URL engine**: offline PSL, IDN/homoglyph, Indian brand look-alikes (incl. rn→m), userinfo trick, shorteners, risky TLDs, http, ports; `POST /api/v1/urls/analyze`
- ◐ **7.3 Providers**: interface + honest `not_configured` for Google Safe Browsing and URLhaus. Live adapters need API keys from the owner.
  - 2026-12-05: Safe Browsing v4 Lookup adapter built (`app/providers/intel/safe_browsing.py`, key in header, match caching, 4 mocked tests). Key in `.env`, but Google answers **403 PERMISSION_DENIED / ACCESS_DENIED** (v4 is deprecated; also tried v5 `urls:search`, same). **Not done** until a live call succeeds. Until then live checks report "Google Safe Browsing could not be reached".
  - ✔ 2026-12-05: **URLhaus live** (`app/providers/intel/urlhaus.py`, Auth-Key header). Verified live: a currently listed URL → `match` → link rated critical; wikipedia.org → `no_match` → "no known threat"; no key → 401. Recorded-response tests in `tests/test_urlhaus.py`. Offline listings → "previously malware" (high, not critical).
- ☑ **7.5/7.6 Message engine**: 18-rule India scam pack (OTP/PIN, PIN-to-receive, KYC/blocking, digital arrest, parcel, lottery, upfront fee, guaranteed returns, task jobs, remote apps, APKs, gift-card/crypto, electricity cut, refund lures, secrecy, instant loans, documents) with negation handling; embedded links, UPI IDs, phone numbers; structured **call** checks; `POST /api/v1/messages/analyze`
- ☑ **7.7 Scam Detection Center** `/check` (link, message, QR, call; screenshot = honest "coming soon") with real per-stage spiral + full report
- ☑ QR decoding in the browser + UPI payment-QR explanation (Phase 9)
- ☑ Password strength (zxcvbn-ts, local) + secure generator `/tools/password` (Phase 9)
- ☑ Public pages: home (working check links), `/tools`, `/help` (6 emergency scenarios, verified 1930 + cybercrime.gov.in), `/about`, `/privacy` + `/terms` (drafts, pending legal review), shared header/footer (Phase 4)
- Tests: API **63/63** (ruff, pyright strict clean); web E2E **78/78** on Edge desktop + mobile (axe WCAG 2.2 AA on all 11 pages, live link/message/call checks, password tools make no network calls, all nav links 200); `next build` clean.
- ☑ **Neon Postgres connected (2026-12-04)**: 3.10 complete. Migration applied live, `alembic check` clean, pooled round trip + readiness verified.
- ☑ **Learning (Phase 11, partial, 2026-12-04)**: `/learn` Academy with 4 lessons (phishing, UPI receiving vs paying, OTP/PIN/passwords, fake calls & digital arrest), each with objective, fictional example, takeaway and a 3-question quiz; progress saved on-device (localStorage, guarded) until accounts exist. `/learn/practice` scam-or-genuine simulator (8 fictional messages, 5 scams). `/guides/upi` UPI safety guide. Nav gains "Learn". E2E **100/100**.
- ☑ **Upstash Redis connected (2026-12-04)**: 3.11 complete (REST backend); live 429 verified.
- ☑ **Accounts & dashboard (Phase 6 + 10, 2026-12-04)**: register/login/logout, server sessions (keyed-hash tokens, HttpOnly SameSite=Lax), global CSRF (double-submit + Origin), lockout after 10 failures, audit log, sessions list/revoke, password change (signs out other devices), signed-in checks recorded as metadata, save/view/delete reports (server-held 30 min, never client JSON), learning progress sync (best score), dashboard (real data + onboarding), settings, data export, account deletion (cascade). Migration 0002 (scan_records, saved_reports, learning_progress) on dev + test branches. API 85/85, E2E 114/114.
- ☑ **Guides & senior mode (2026-12-04)**: `/guides` index + shared `/guides/[slug]` page for UPI, banking, WhatsApp, online shopping and "five golden rules" for seniors (content in `web/src/content/guides.ts`, reviewed date on each, share button). "Larger text & simpler view" switch (header/menu + seniors guide): 16→19 px root, no texture/motion/intro, applied before paint, remembered on device. Header collapses to the menu below 1024 px. E2E 142/142.
- ☐ Save larger-text preference to the account (`user_preferences.senior_mode` exists; needs `/me/preferences`).
- ☑ **Forgot / reset password (2026-12-05)**: `/forgot-password`, `/reset-password`, "Forgot password?" on sign-in. Same answer for unknown emails, emails sent after the response, 30-min single-use links stored hashed, newest link only, 3/hour per email, reset signs out every device. Mail providers: console (dev), outbox (tests), Resend (production; enforced). API 91/91, E2E 156/156.
- ☑ **Cyber Complaint Assistant (PRD #21, 2026-12-05)**: `/complaint`: 5 guided steps (what happened, when/how, money + multiple payments with UTRs, suspect details, description) → plain-text summary with copy/download/print, urgent 1930 band when money was lost, next steps, evidence checklist. 100% client-side (E2E asserts no typed detail appears in any request). Linked from help, tools, footer, dashboard. E2E 164/164.

- ☑ **Security review (2026-12-05)**: see SECURITY_REVIEW.md. Fixed: XFF rate-limit bypass (High), open redirect after sign-in (Medium), reset token in query string, CSRF cookie Secure flag, lockout message enumeration (Low). Deps and git history clean. API 93/93, E2E 166/166.
- ✔ Least-privilege DB role `chakraview_app` (dev/test), request access log, post-deploy smoke check (`app.scripts.smoke`), daily snapshot script + restore drills passed (RUNBOOK.md).
- ☐ Launch: run role script + switch DATABASE_URL on production; uptime monitor; schedule daily snapshot; email verification (after Resend); set PROXY_SHARED_SECRET + CLIENT_IP_HEADER on the host.

### End-of-project sign-ups (owner: "do that in last")
- ✔ Connect Resend (2026-12-05: key in `.env`, `MAIL_PROVIDER=resend`, test send to delivered@resend.dev accepted). Still needs a verified domain (with hosting) before mail reaches anyone but the owner. Free plan without a verified domain only delivers to the owner's own address.
- ☐ Email verification on sign-up (same mail plumbing; not started).
- ☐ Apply migrations 0002 to the Neon `production` branch at launch.
- Not yet: AI (needs Anthropic key), screenshot OCR, reputation providers (keys), accounts/dashboard (needs hosted DB), learning academy, scam alerts, admin.

## Phase 4 — Public website
4.1 Home (DESIGN §12) with demo walkthrough labelled · 4.2 Tools directory (grouped, searchable) · 4.3 Guides content: UPI, banking, password, MFA (reviewed text) · 4.4 About, Contact · 4.5 Legal drafts (flagged "draft, pending legal review") · 4.6 Scam alerts page with empty state.
Done when: pages pass anti-generic checklist, axe, responsive screenshots.

## Phase 5 — Backend foundation (completes 3.9–3.12)
OpenAPI typed client generation for web; error conventions tested; readiness check.

## Phase 6 — Auth & users
Register, login, logout, sessions list/revoke, password change/reset (dev mailer), CSRF, lockout, `/auth/me` SSR, protected routes, roles. Tests: authn, authz, CSRF, IDOR, rate limits.

## Phase 7 — Unified analysis (core milestone)
7.1 Risk engine (pure, table tests) · 7.2 URL normalisation + heuristics + brand list · 7.3 Provider interface + Safe Browsing/Web Risk adapter + URLhaus adapter (after doc/terms review) · 7.4 `/urls/analyze` · 7.5 Rule pack + message preprocessing · 7.6 `/messages/analyze` (rules-only first) · 7.7 Scam Detection Center UI (link, message, call) + Report page · 7.8 scan_records + save reports + history · 7.9 Demo mode + provider-failure simulation.

## Phase 8 — AI
8.1 AI orchestration (Anthropic adapter, untrusted blocks, structured output, validation, repair, quotas, ai_usage) · 8.2 AI step in message engine · 8.3 Screenshot upload + OCR + UI · 8.4 Assistant chat (SSE) + page · 8.5 Prompt-injection test set · 8.6 Eval dataset (≥ 60) + runner + first results recorded.

## Phase 9 — Additional tools
QR (client decode, UPI intent parsing) · Password checker + generator · Payment/shopping presets · UPI/banking/social/device guides · Device & account checklists · Breach lookup (if A4 approved).

## Phase 10 — Dashboard
Overview from real data + onboarding, recommendations, notifications (in-app), reports, preferences, export, delete account.

## Phase 11 — Learning & incidents
Incident templates (6) + workflow UI + saved incidents + complaint guide · Academy (4 lessons MVP) + progress + quiz · Simulator (P1) · Senior mode.

## Phase 12 — Admin
Provider status, alerts CMS, users, audit log (all role-checked, audited).

## Phases 13–16 — Integration, hardening, performance, final QA
Full E2E (§22.4 journeys), security audit (Prompt 16), Lighthouse/k6, deployment config, monitoring, backup drill, readiness report (READY / READY WITH WARNINGS / NOT READY).

## Recommended first task after approval
**3.1 → 3.2 → 3.5**: repo + compose, web scaffold, then the intro sequence on a minimal home. This gets the brand experience visible early, and the docs then drive everything else.
- ✔ 2026-12-05: AI assistant removed from scope (owner). No Anthropic sign-up needed.
- ✔ 2026-12-05: `/alerts` official scam alerts page (links to official sources; in header + footer; E2E + axe).
- ✔ 2026-12-05: Cleanup of removed-feature traces: Tools "Coming soon" note and dead branches, home grid fixed for 4 choices, "Not set up yet" wording, screenshot/AI leftovers in dashboard, report evidence, dev gallery, API types, rate limits (screenshots, breaches, admin), body limit; `screenshot` dropped from scan_records CHECK (migration 0003, applied to dev + test). Privacy page rewritten to match accounts/history/saved reports/Resend/cookies. Docs mark removed and never-built features.
- ✔ 2026-12-05: Data clean-up script `app.scripts.purge` (sessions, tokens, 180-day history except saved reports, audit IP 90 d / rows 1 y), tested. ☐ Schedule it daily at launch.
- ☐ Production: run migrations 0002 + 0003, then app_role.py.
- ✔ 2026-12-05: Features (owner): "Stop it reaching others" on Medium+ results (Chakshu for messages/calls, cybercrime.gov.in, tel:1930; Warn family via Web Share or wa.me, Copy warning; text names only the website or message kind), Safety checkup `/checkup` (12 weighted questions, browser-only, score + prioritised fixes), search listing (sitemap.xml, robots.txt, Open Graph image + tags). E2E `features.spec.ts`. ☐ Hindi: scope pending owner choice.
- ◐ 2026-12-05: Multi-language (owner): stage 1 done: `[lang]` routing, typed dictionaries, 7-script fonts, language-aware links/redirects, real 404 for unknown guides/lessons, E2E on production build. Next: Hindi texts for every page, guides, lessons and check results; then mr, bn, ta, te, gu. Each language needs native-speaker review before it joins LIVE_LANGS.
