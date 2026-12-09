# ChakraView — Project Memory

Decisions, constraints, open problems and progress notes. Newest first within each section.

## Decisions (proposed, pending owner approval unless marked ✔)
- **D1** Modular monolith: `web` (Next.js) + `api` (FastAPI), same-origin via Next rewrites; no microservices.
- **D2** Server-side opaque sessions (hashed in DB), cookie `SameSite=Lax`, CSRF double-submit + Origin check. Own thin auth layer over argon2-cffi rather than fastapi-users (simpler, auditable for cookie model).
- **D3** No background job system in MVP; screenshot OCR runs synchronously with timeouts. Use **arq** (asyncio + Redis) when needed instead of Celery/RQ (RQ lacks Windows support; Celery heavy). *Deviation from master spec §13.1, justified.*
- **D4** QR decoding happens in the browser; only the decoded URL reaches the server (privacy + no image upload).
- **D5** Password strength + generation are client-only; passwords never sent anywhere.
- **D6** No submitted content persisted by default; scan_records hold metadata (registrable domain or generic label, indicator codes, classification).
- **D7** Risk engine: provider matches dominate; AI influence capped at +1 level and cannot lower provider-confirmed risk.
- **D8** Design direction "Ink & Chakra": paper/oxblood from the actual logo; spiral motif used functionally as analysis progress; risk colours distinct from brand red; IBM Plex (has Devanagari) + Instrument Serif (hero only).
- **D9** Official reporting channels come only from a curated `official_channels` table with `verified_on` dates; the AI cannot invent channels.
- **D10** Repo layout `web/`, `api/`, `e2e/`, `infra/`, docs at root.

## Constraints
- Local machine (Windows 11) has no Docker, PostgreSQL, Redis or ffmpeg. Video re-encoding and local DB need one of: Docker Desktop install, native installs, or hosted dev services.
- Google Safe Browsing Lookup API is for non-commercial use; commercial launch needs Web Risk (paid). Verify current terms at integration time.
- HIBP breach search requires a paid API key.
- Intro video has no audio track and is 1920×1080, 10 s (≈2 MB). Will be re-encoded to a smaller 720p variant for mobile.

## Owner approvals ✔ (2026-12-04: "Approve defaults")
- All proposed decisions D1–D10 and PRD assumptions A1–A9 approved with their defaults:
  - AI: Anthropic Claude (analysis/chat + screenshot OCR). Owner to supply `ANTHROPIC_API_KEY`.
  - Threat intel: Google Safe Browsing + URLhaus (owner registers keys). VirusTotal optional, not default.
  - Local infra: Docker Desktop (owner installs).
  - Breach lookup: deferred to P1.
  - Logo: traced SVG mark approved for nav/favicon; raster cut-out until it exists.
  - Intro: full 10 s, once per browser, skippable.

## Owner decisions ✔ (2026-12-06, Master Development Prompt V1.0)
- Checks stay free without an account; sign-in adds the Command Center, history, notifications, profile, settings.
- AI Assistant and screenshot scanning stay removed.
- New blue/teal palette with Light/Dark/System; keep owner-chosen per-language fonts.
- No Vulnerability Center / Network Security (no real scanner; no fake modules).
- Theme switch: ink-spill reveal (owner reference video).
- Full plan: UPGRADE_PLAN.md.

## Open questions for the owner
1. **Hosting target** for the demo (e.g. Vercel + Render/Railway/Fly, or a single VPS). Not needed until Phase 16.

## Implementation notes & deviations (2026-12-06)
- **Netlify deployment configuration**: Netlify defaulted to building in the repository root where `package.json` had no `build` script (only Neon tooling dependencies). Added `netlify.toml` in repository root and `web/` with `base = "web"`, `command = "npm run build"`, `publish = ".next"`, and `@netlify/plugin-nextjs` runtime. Also added a fallback `build` script in the root `package.json` to handle builds dispatched at repository root.

## Implementation notes & deviations (2026-12-04)
- **Next.js 16.5 with `cacheComponents` + `partialPrefetching`** (scaffold defaults kept). Read `web/node_modules/next/dist/docs/` before using Next APIs; e.g. `next/image` `priority` is deprecated (use `preload`); request-time values like `new Date()` in server components break prerendering.
- **Intro** decided before first paint by an inline script (`web/src/features/intro/prepaint.ts`). Reduced motion, Save-Data/2G, `?nointro`, non-home paths and repeat visits skip the intro entirely (DESIGN §3 said a 200 ms cross-fade for reduced motion; skipping is simpler and calmer). The mark-to-nav morph is simplified to overlay fade/scale + staggered content reveal.
- **Intro video re-encoded (2026-12-05)**: owner installed ffmpeg 9.1 via winget (Gyan.FFmpeg; unsigned but allowed by Smart App Control; binary in `%LOCALAPPDATA%/Microsoft/WinGet/Packages/Gyan.FFmpeg_*/ffmpeg-9.1-full_build/bin`). 720p WebM ~270 KB and MP4 ~330 KB from the 2 MB 1080p original; `<source media="(min-width: 1280px)">` keeps the original for wide screens. Fallback to the static mark unchanged (stall timer / play() rejection).
- Intro video frame edge colour is #020406 → `--intro-bg`. The video's own look is red neon on near-black with a HUD frame, ending on the mark + "CHAKRAVIEW" wordmark, which is more "cyber" than the paper site. The intro is a deliberate dark "curtain" before the paper page.
- **Logo mark**: cut out from the paper artwork by luminance threshold + despeckle; vector trace with potrace (`web/public/brand/mark.svg`, `web/src/components/brand/mark-path.ts`). Theming via `--logo-fill` (oxblood on paper, paper on night).
- **Playwright** lives in `web/e2e` (shares web's node_modules) instead of root `e2e/`. Runs on installed **Microsoft Edge** because bundled Chromium lacks H.264.
- Home "check" cards are explicitly marked "Coming soon" (non-interactive) until the engines exist (Rule 1: no fake buttons).

- **CSP without nonces** (decision 2026-12-04): pages are statically prerendered (`cacheComponents`), and Next.js can only inject nonces into dynamically rendered pages. So `script-src 'self' 'unsafe-inline'` (Next's documented "without nonces" setup) with all other directives strict (`object-src 'none'`, `frame-ancestors 'none'`, `connect-src 'self'`, etc.). Defence against XSS relies on React escaping + no user HTML rendering. Revisit with nonces on dynamic authenticated routes. ARCHITECTURE.md §7.4 updated.
- **Python environment (resolved 2026-12-04, owner chose option 1)**: the block is **Smart App Control** (enforcing). It rejects uv's unsigned venv launcher and mypy's compiled `librt` DLL; other compiled wheels (pydantic-core, asyncpg, argon2-cffi, lupa) load fine. Rules on this machine:
  - Create the API venv with the signed CPython: `python -m venv api/.venv` (not `uv venv`/`uv sync`).
  - Install deps with pip from `pyproject.toml` (deps + dev group); run tools as `api/.venv/Scripts/python.exe -m <tool>` (pip's `.exe` wrappers are unsigned).
  - Type checking uses **pyright strict** (`npx pyright@1.1.414` in `api/`) instead of mypy.
  - Smart App Control stays ON. Do not suggest disabling it (one-way switch).
- pyright caught a real bug the tests didn't: column helper `created_at()` was shadowed by the `created_at` class attribute inside `Session`, so `last_seen_at = created_at()` would crash on import. Helpers renamed to `created_at_column()` / `updated_at_column()`; a model-import + migration-parity test now guards this.
- (Superseded) **Python blocked locally**: Windows Application Control ("An Application Control policy has blocked this file", os error 4551) blocks `api/.venv/Scripts/python.exe` created by uv. I did not work around it. The owner needs to allow it (Smart App Control / WDAC policy) or run the API in Docker. Until then the API tests (`api/tests`) and Alembic migration are written but **unexecuted**.
- **Dropzone** uses a native file input inside a `<label>` (axe flagged the earlier `role="button"` version for nested-interactive + label/name mismatch).
- Recommendation emphasis uses ink outline, not brand tint: the oxblood tint read as an error state.
- Added `--on-indigo` token (fixed paper colour) for text on indigo in both themes.
- Report fixtures use the reserved `.test` TLD and `demo: true`; gallery route returns 404 in production builds.
- Assessment TS types in `web/src/lib/api/assessment.ts` are hand-written until the analysis endpoints exist and OpenAPI type generation is set up.

- **No Docker (decision 2026-12-04)**: hardware virtualization is off in firmware and the owner doesn't want long installs. Local dev runs with `RATE_LIMIT_BACKEND=memory` (repo-root `.env`, git-ignored). When accounts need a database: free hosted Neon (Postgres) + Upstash (Redis); the owner only signs up and pastes two connection strings.
- **Official channels verified 2026-12-04**: 1930 (National Cyber Crime Helpline, financial fraud) and https://cybercrime.gov.in (National Cyber Crime Reporting Portal), confirmed via an MHA Rajya Sabha answer (3908, 2022), state police and bank pages. Live in `api/app/modules/risk/official.py` and the web footer/help page. Only these two are cited; other channels (e.g. Sanchar Saathi) are not used until verified.
- **Rule-based mode is honest by design**: providers report `not_configured`; a clean-looking URL with no reputation answer is "Unable to verify" (never "no known threat"); message results without AI never get "high" confidence.
- **E2E and rate limits**: the dev API's in-memory limiter allows 20 link / 15 message checks per hour per IP. Repeated E2E runs against a long-running dev API can hit 429; restart the API to reset.
- Brand list for look-alike detection lives in `api/app/modules/urls/brands.py`; add a domain only after confirming it's official.

- **Neon setup (2026-12-04)**: the owner pasted Neon's generic agent prompt (postgres, auth, ai-gateway, functions, realtime). Decision: **Postgres only**. Neon Auth/AI gateway/functions/realtime would duplicate the approved architecture (own session auth in FastAPI, Anthropic AI). CLI run via `npx neon@9.13.0` (no global install), `--no-agent-setup` (didn't modify coding-agent configs). `neon.ts` declares Postgres only (`auth: false`); `config plan` showed no changes before deploy. `.neon` link file is git-ignored; root `package.json` holds only `@neon/config`/`@neon/env` for `neon.ts`.
  - A pre-existing `neon_auth` schema exists in the database (Neon-managed). ChakraView tables live in `public`. Never touch `neon_auth`.
  - App uses the **pooled** URL (PgBouncer transaction mode): no session `SET`/`server_settings` on pooled hosts (driver `command_timeout` instead), unique prepared-statement names, `pool_recycle=300` (scale-to-zero). Migrations use `DATABASE_URL_UNPOOLED` (direct), per Neon docs.
  - Commands: `api/.venv/Scripts/python.exe -m alembic upgrade head` (from `api/`), `... -m alembic check`.
- **uvicorn --reload is unreliable in this OneDrive folder**: restart the `api` preview server after backend changes.

- **Learning content** lives in `web/src/content/lessons.ts` and `practice.ts` (reviewed, static; all examples fictional with `.test` links and masked numbers). Learning progress is device-only until accounts; migrate to the `learning_progress` table later.

- **Neon agent tooling (2026-12-04, owner request)**: project-scoped skills `neon` + `neon-postgres` for Claude Code in `.claude/skills/` (pinned in `skills-lock.json`; check with `npx neon@9.13.0 skills status`, update with `... skills update -y`). Project-level Neon MCP server in `.mcp.json`: HTTP `https://mcp.neon.tech/mcp?projectId=icy-night-23640808`, **OAuth** (no API key on disk). Other Neon skills (auth, functions, object-storage, ai-gateway, realtime) deliberately not installed: unused by ChakraView. Global `~/.claude.json` left unchanged.

- **Upstash via REST (2026-12-04)**: the owner supplied REST credentials (URL + token), not a `rediss://` URL, so the limiter has a third backend `upstash` (`app/core/upstash.py`) running the same atomic Lua sliding window via HTTPS `EVAL`. Health check pings it. **The token was pasted in chat, so it should be rotated** in the Upstash console and the new value put in `.env` (`UPSTASH_REDIS_REST_TOKEN`), then restart the API.
- **E2E isolation**: Playwright starts its own API with `RATE_LIMIT_BACKEND=memory` so tests never consume real Upstash counters. Stop the dev `api` preview server before running E2E, or tests reuse it and may hit real limits. The webServer command uses an absolute Windows path (cmd.exe rejects `.venv/Scripts/...`).

- **Neon branches (2026-12-04)**: `production` (untouched since 0001; do not use locally), `dev` (repo `.env` DATABASE_URL, migrated to 0002), `test` (TEST_DATABASE_URL; pytest truncates all tables before each DB test; Playwright's own API uses it too). Production URLs kept as `PROD_DATABASE_URL*` in `.env` for launch only.
- **Auth decisions**:
  - CSRF is enforced in middleware for ALL unsafe `/api/v1` methods (incl. login/register), so new endpoints can't forget it. Web client fetches `/auth/csrf` once and echoes the cookie in `X-CSRF-Token`.
  - Duplicate sign-up returns **409 with a "sign in instead" message**: a deviation from API.md's silent-201 (no email provider yet to send "already registered" mail). Mitigated by the 5/hour register limit.
  - Argon2 hashing/verify run via `asyncio.to_thread`; inline hashing stalled every request under concurrent sign-ups (found by E2E under load).
  - Session token: 256-bit random, stored as HMAC-SHA256 with SESSION_SECRET_PEPPER (dev fallback pepper if unset; production requires ≥32 chars).
  - Password policy server-side: 10–128 chars, not common/low-variety, no email name. Browser shows zxcvbn strength.
  - Deliberate sign-out sets `intentional` so RequireAuth doesn't bounce to /login (real bug found by E2E).
- **Scan records** store: kind, context, classification, confidence, label (domain for links, type for messages), indicator codes, provider statuses, engine version. Never message text. DATABASE.md's `input_fingerprint`/`prompt_version` columns omitted until needed.
- **Saving reports**: the server keeps the full assessment 30 min in the cache (memory/Upstash) after a signed-in check; `POST /reports {scan_id}` copies it. After 30 min: 409 "run the check again".
- **Next.js 16 notes**: `/learn/[slug]` exports `instant = false` (a loading.tsx would turn unknown slugs into 200 soft-404s). With Cache Components, previous routes stay mounted but hidden (React Activity), so E2E text queries may need `.filter({ visible: true })`. `turbopack.root` pinned to `web/` because the repo root has a package.json for neon.ts.
- **Test-only knob**: `RATE_LIMIT_MULTIPLIER` (Playwright API sets 50); Settings refuses ≠1 in production.

- **Guides** are data (`web/src/content/guides.ts`) rendered by one page; adding a guide = one object. App menu steps are phrased as "where to look" with a reviewed date, because app UIs change. Banking guide avoids quoting RBI liability day-counts (unverified); it only says reporting speed matters.
- **Senior mode** = `html[data-senior="on"]` set by the pre-paint script from `localStorage["cv.senior"]`; root font-size 118.75% (everything is rem-based), no animations/transitions/paper grain, intro skipped. Device-only for now.

- **Email**: `app/providers/mail.py`: `console` prints the message (incl. reset link) to the API log, `outbox` writes JSON to git-ignored `api/.outbox/` (Playwright uses it to read reset links), `resend` POSTs to `https://api.resend.com/emails` with `Idempotency-Key`. Production refuses anything but `resend` + key. Without a verified domain Resend only delivers to the account owner's address, so a domain is needed before real users.
- Reset-link page strips `?token=` from the URL on load and sets `referrer: no-referrer`.

## Known limitations (product)
- Cannot identify incoming calls, inspect devices or social-account settings; all such features are guided checklists or descriptions.
- Assessment accuracy unknown until eval dataset is run; no accuracy claims until then.

## Progress log
- 2026-12-05 (n): Security review done (SECURITY_REVIEW.md). Client IP now only via web `src/proxy.ts` + shared secret; never trust X-Forwarded-For. Reset links use `#token=`.
- 2026-12-05 (m): Home hero now shows a labelled example check result (fictional SMS, honest stages) instead of the enlarged logo. E2E 164/164 (warm). Playwright `retries: 1` because cold dev compiles under parallel load caused random timeouts; watch the "flaky" count.
- 2026-12-05 (l): Unslop polish pass (light slop): sentence-case labels, weights 400/500, quieter top bar, check-mode switcher as 5 tiles, balanced headings, fixed global focus rule overriding outline utilities. E2E 164/164.
- 2026-12-05 (k): Cyber Complaint Assistant (client-only). E2E 164/164. Owner asked to leave all sign-ups (Resend, Safe Browsing, URLhaus, hosting, Anthropic) for the end.
- 2026-12-05 (j): Forgot/reset password built. API 91/91, E2E 156/156. Real delivery waits on Resend key.
- 2026-12-04 (i): Guides (banking, WhatsApp, shopping, seniors + UPI moved to shared page) and larger-text senior mode. E2E 142/142.
- 2026-12-04 (h): **Accounts built.** Neon `dev` (local app) and `test` (automated tests, truncated per test) branches created from `production`. API 85/85, E2E 114/114.
- 2026-12-04 (g): **Upstash Redis connected** over its REST API (`RATE_LIMIT_BACKEND=upstash`). Readiness `redis: ok`; live test blocked the 21st link check with 429; counters verified in Upstash then deleted. E2E 100/100 (isolated memory API).
- 2026-12-04 (f): Learning Academy (4 lessons + quizzes), practice simulator, UPI guide. E2E 100/100. Button no longer transitions opacity (axe caught low contrast mid-fade).
- 2026-12-04 (e): **Neon Postgres connected** (project icy-night-23640808, branch `production`, Postgres 18). Migration 0001 applied; `alembic check` = no drift; app round-trip verified through the pooler; readiness OK via web proxy. E2E 78/78.
- 2026-12-04 (d): Owner is non-technical and wants Claude to drive; Docker dropped (virtualization off). Built rule-based URL + message engines, endpoints, /check, QR, password tools, help/tools/about/privacy/terms. API 63/63, E2E 78/78.
- 2026-12-04 (c): API venv rebuilt with signed Python; ruff + pyright strict + pytest 22/22 green; API ↔ web proxy verified end-to-end.
- 2026-12-04 (b): Component library + report components + dev gallery; Next proxy + security headers; FastAPI skeleton, rate limiter, DB models + Alembic baseline (Python side unexecuted, blocked by OS policy). Web E2E 26/26.
- 2026-12-04: Phase 3 started. Web app scaffolded (`web/`), tokens + fonts, brand marks derived from the original artwork, intro sequence with skip/Esc/reduced-motion/nointro/fallback, minimal honest home page ("Coming soon" checks, no fake actions). Playwright 14/14 pass (Edge desktop + Pixel 7). `next build` OK, home fully static.
- 2026-12-04: Phase 1 done (empty repo, assets located). Phase 2 drafts written: PRD, DESIGN, ARCHITECTURE, DATABASE, API, AGENTS, TASKS, MEMORY. Awaiting approval.
- **Ops hardening (2026-12-05)**: app connects as least-privilege role `chakraview_app` (created by `app/scripts/app_role.py` with the owner URL; re-run after every migration). Migrations and test TRUNCATE use the owner (`*_UNPOOLED`). Access log `chakraview.access` (method, path, status, duration; no query/body). Readiness DB timeout raised 3 s → 10 s because Neon cold starts tripped it (found by the smoke check). Same cause made the engine connect timeout (5 s) fail random requests during a long pytest run (TLS handshake TimeoutError, different test each time); raised to 10 s, full suite then 103/103. Free plan keeps only 6 h of history, so `app/scripts/snapshot.py` makes daily snapshot branches (keep 5; 10-branch limit). PITR and snapshot restore drills passed on dev. Ops scripts use `# pyright: basic` (untyped asyncpg / CLI JSON); the app stays strict. Runbook: RUNBOOK.md.
- **Home hero logo restored (2026-12-05, owner decision)**: the owner wants the big logo in the hero, not the example check result (HeroPreview removed). Don't replace brand elements in design passes without asking first. Intro video then changed from once-per-browser to **once per visit** (sessionStorage), because the owner wants visitors to see it; same day.
- **AI assistant dropped (2026-12-05, owner decision: "remove bot")**: no Anthropic sign-up. Removed the "Ask ChakraView AI" home choice, the AI stage of the check spiral (now 3 rings), the "ChakraView AI not configured" provider on message checks and the `assistant.chat` rate-limit bucket. Messages now pass `rules_only=True` to the risk engine (same confidence cap as before, wording no longer mentions AI). About/Privacy say ChakraView doesn't use AI. Screenshot text reading depended on AI, so the owner had the screenshot option removed (home choice, Tools entry, check-screen mode); QR image upload stays. Engine still understands `ai_inference` evidence if AI ever returns.
- **Scam alerts = official links page (2026-12-05, owner chose "official sources")**: probed feeds first. RBI press/notification RSS works but holds only the latest 10 items, almost never scam-related; PIB RSS answered once then 301 with empty body; CERT-In has no feed. So no live feed (it would be empty or broken). `/alerts` links to RBI Kehta Hai, CERT-In advisories, PIB Fact Check, Chakshu (Sanchar Saathi), Sachet and cybercrime.gov.in, plus tel:1930; all URLs returned 200 on 5 Dec 2026 (`web/src/content/alerts.ts`, VERIFIED_ON). Header got a 7th link, so the full desktop nav now starts at `xl` (1280 px); below that the menu button is used (links wrapped at 1024).
- **Trace cleanup (2026-12-05, owner: "remove traces of removed features")**: page-text scan of every route plus code grep. Fixed visible leftovers (Tools "Coming soon" note, home grid 3-col with 4 items, stale Privacy page claiming "no accounts"), and invisible ones (ai_inference source type, screenshot input kind + migration 0003, unused buckets). Found that DATABASE.md retention purges were never implemented; tracked in TASKS. Guide/help advice to "keep screenshots" as evidence is real advice, not a trace. No new tables, so app_role.py re-run not needed for 0003 (constraint only).
- **Retention purge (2026-12-05)**: `app/scripts/purge.py`, owner connection (app role can't UPDATE/DELETE audit_events by design). Decision: history entries the user saved as a report are kept past 180 days, because deleting the scan would cascade-delete the saved report, which DATABASE.md says lives until the user deletes it. Not yet scheduled; schedule with the daily snapshot at launch.
- **Share/report, checkup, SEO (2026-12-05)**: share text deliberately excludes pasted content (registrable domain or message kind only) since wa.me puts it in a URL. Checkup is browser-only; score bands describe habits ("Strong habits / Some gaps / Several gaps"), never safety. `opengraph-image.tsx` copies light token hex values because ImageResponse can't read CSS variables. A root `alternates.canonical: "./"` was tried and removed (risk of every page canonicalising to home).
- **Languages (2026-12-05, owner: everything, in en/hi/mr/bn/ta/te/gu)**: pages live in `web/src/app/[lang]/`; `proxy.ts` rewrites plain paths to `/en/...` (English keeps its URLs) and serves `/hi/...` etc. as-is (no /en redirect: Next can re-run the proxy on the rewritten path). `i18n/config.ts`: ALL_LANGS (planned) → LANGS (complete dictionary, routed) → LIVE_LANGS (fully translated + reviewed, shown in the switch). Dictionaries are typed so a missing key fails the build. Internal links use `@/components/i18n/link` (keeps the language); programmatic redirects use `useLocalePath`. `dynamicParams` is not allowed with cacheComponents; unknown languages 404 via `notFound()` in the layout. Fonts: Plex Sans Devanagari (hi, mr; same family as the Latin face), Noto Sans Bengali/Tamil/Telugu/Gujarati (Plex has no such scripts; Noto shapes conjuncts reliably); unicode-range means English pages download none. Extra line-height for Indic scripts. Translations are written by the developer and **must be reviewed by a native speaker per language before going live**.
- **E2E now runs against a production build by default** (`npm run build && npm run start`; `E2E_DEV=1` for the dev server). After adding `[lang]`, the dev server stalled under parallel first-time compiles (page loads never firing "load"); production runs 184 tests in ~2.5 min. The production run exposed a soft-404: unknown `/guides/<x>` and `/learn/<x>` answered 200 (the PPR shell streams before `notFound()`); the proxy now rewrites unknown slugs to a missing path for a real 404.
- **Translation review (2026-12-05, owner decision)**: owner trusts the developer translations and accepts going live without a separate native-speaker review ("it's okay, I believe in you"). Keep translations simple and close to the English for safety advice; fix any wording a speaker reports.
- **Hindi live (2026-12-05)**: every page, guide, lesson, quiz, practice game, check result (api/app/modules/i18n, by Accept-Language) and API error is in Hindi; `LIVE_LANGS = ["en","hi"]`. Page scan found no English left on /hi pages. Owner chose to skip a separate native-speaker review. On a loaded machine run E2E with `--workers=2`; the default parallelism times out registration-heavy tests. Signed-in header shows a Settings gear (owner request); the phone menu closes after a language is picked.

## 2026-12-06 · three.js for the robot mascot
`three@0.187.0` (MIT, released Oct 2026) + `@types/three`. Used only by `features/mascot/robot-mascot.tsx`,
loaded with dynamic `import()` on the client so it stays out of first-page JavaScript. Original robot
built from primitive shapes (owner's toy photo was a style reference only). Oxblood body, no blue.
Reduced motion: one still frame. No WebGL: falls back to the snake mark.

## 2026-12-06 · React Bits components + gsap
Vendored unchanged in `web/src/vendor/react-bits/` (GradientASCII, LetterGlitch, TechText, TextLoop; JS + CSS
from reactbits.dev registry, MIT + Commons Clause: free to use in this site, not to resell as components).
Typed through sibling `.d.ts` files; eslint ignores `src/vendor/**`. `gsap@3.15.1` (TextLoop dependency).
Recoloured through props only (no blue). "Get started" screen (features/get-started) uses GradientASCII and
shows only when the intro plays.

## 2026-12-06 · No accounts (owner decision)
Sign-in removed completely. Every feature works for everyone; history, saved reports (full result),
profile (name, built-in avatar), in-app notification setting, analytics and to-dos are computed from
`web/src/lib/device-store.ts` (localStorage, newest 200 checks / 50 reports). A check stores only type,
context, result and the website's domain, never message text. Settings: Download my data (JSON from the
device) and Erase everything on this device. Removed from the web app: login/register/forgot/reset/
verify pages, auth guard in proxy.ts, account menu, device list, password change, account deletion,
server learning-progress sync. Navigation is a dock everywhere (public + workspace), no sidebars.
Follow-up (not done): the API's auth, /me, /reports, /scans and learning-progress endpoints and their
tables are now unused by the website; remove them (and DATABASE.md/API.md entries) in a separate change.
`/auth/csrf` is still used for CSRF on the free checks.

## 2026-12-06 · Unverified clean URLs return `no_known_threat` (owner decision)
Owner requested that URL checks with no configured/responding reputation providers and no heuristic indicators return `no_known_threat` (with `low` confidence and disclosed provider limitations) instead of `unable_to_verify`. Updated `api/app/modules/risk/engine.py`, `api/tests/test_url_engine.py`, and `ARCHITECTURE.md` §4.4.

## 2026-12-09 · Reverted: unverified clean URLs are `unable_to_verify` again
The 2026-12-06 change (made via another agent) labelled links "No known threat" when no reputation
source had actually checked them. That reads as "safe" without evidence (AGENTS.md §1), so it is
reverted with the owner's approval: no answering provider + no indicators → `unable_to_verify`.
Also removed the duplicate `web/netlify.toml` (the root `netlify.toml` with `base = "web"` is the one Netlify uses).

## 2026-12-09 · Netlify removed (owner)
Deleted netlify.toml, the root package.json build script and the .netlify ignore lines. Hosting is undecided; the API (api/) must be hosted separately and web/ pointed at it with API_INTERNAL_URL.

## 2026-12-09 · Paused (owner)
Open items when work resumes: (1) restore the real .env (it was overwritten by the blank template; use OneDrive
version history or re-fetch keys from Neon/Upstash/Resend); (2) host api/ online and set API_INTERNAL_URL for web/;
(3) run the full Playwright suite; (4) remove the now-unused server account/history code; (5) MiroFish (needs an LLM
key + Zep key; run its commands only inside the MiroFish folder); (6) legal review of privacy/terms.
