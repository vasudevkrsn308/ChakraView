# ChakraView — Architecture

> Status: **v0.1 — approved by owner 2026-12-04** · Read with PRD.md, DESIGN.md, DATABASE.md, API.md.

---

## 1. Shape: modular monolith, two deployables

```
            Browser
               │  HTTPS, same origin
               ▼
 ┌──────────────────────────────┐
 │  web  (Next.js, TypeScript)  │  SSR/RSC pages, static assets, intro video
 │  /api/v1/*  → rewrite proxy ─┼──────────────┐
 └──────────────────────────────┘              │ private network
                                               ▼
                              ┌────────────────────────────────┐
                              │  api  (FastAPI, Python 3.13)   │
                              │  modules: auth · users · urls  │
                              │  messages · screenshots · ai   │
                              │  risk · intel · incidents      │
                              │  learning · reports · alerts   │
                              │  notifications · admin · audit │
                              └──┬───────────┬──────────┬──────┘
                                 │           │          │ egress-restricted
                          PostgreSQL       Redis     External: AI provider,
                          (state)     (rate limits,  Safe Browsing, URLhaus,
                                       cache, jobs)  OCR, (breach, P1)
```

- **Same-origin**: the browser only talks to `web`. Next.js rewrites `/api/v1/*` to the FastAPI service, so the session cookie is first-party, `SameSite=Lax`, and CORS stays closed (no cross-origin API in production).
- **No microservices.** One API process type (+ optional worker process from the same codebase when a job queue is justified).

## 2. Technology (versions pinned at setup after checking current releases)

| Layer | Choice | Notes |
|---|---|---|
| Web | Next.js (App Router) + React + TypeScript strict | RSC by default; client components only for interactivity |
| Styling | Tailwind CSS v4 + CSS variables from DESIGN.md | tokens in one file |
| Primitives | Radix UI | accessibility |
| Motion | `motion` | reduced-motion aware wrappers |
| Icons | lucide-react | single family |
| Client validation | zod | mirrors server schemas (generated types from OpenAPI) |
| QR decode | `jsQR` or `zxing-wasm` (evaluate size/licence at setup) | runs in browser |
| Password strength | `zxcvbn-ts` | runs in browser |
| API | FastAPI + Pydantic v2 | OpenAPI at `/api/v1/docs` (disabled in prod or admin-gated) |
| ORM / migrations | SQLAlchemy 2 (async, asyncpg) + Alembic | |
| DB | PostgreSQL 16+ | |
| Cache / limits | Redis 7 | rate limiting, provider cache, (job queue) |
| Password hashing | argon2-cffi (Argon2id) | |
| HTTP client | httpx with custom SSRF-safe transport | |
| Jobs | **None in MVP** (sync with timeouts in threadpool); **arq** when needed | RQ/Celery have poor Windows support; arq is asyncio + Redis |
| AI | Provider interface; default Anthropic Claude | |
| Tests | pytest, pytest-asyncio, fakeredis[lua], respx; Playwright (Edge) + axe-core; pyright strict + ruff | |
| Observability | structlog JSON logs + OpenTelemetry (traces, FastAPI + httpx + SQLAlchemy instrumentation) | exporter configurable |
| Packaging | pip + `python -m venv` (Python; uv's venv launcher is blocked by Smart App Control on the dev machine), npm (web) | |
| Containers | Dockerfiles for web/api + docker-compose for Postgres/Redis | |

## 3. Repository layout

```
/
├─ PRD.md DESIGN.md ARCHITECTURE.md DATABASE.md API.md AGENTS.md TASKS.md MEMORY.md
├─ assets/brand/               original owner-supplied assets (never modified)
├─ web/                        Next.js app
│  ├─ src/app/                 routes: (public)/, (auth)/, (app)/, admin/
│  ├─ src/components/ui/       design-system components
│  ├─ src/components/report/   RiskBanner, EvidenceList, SpiralProgress, ...
│  ├─ src/features/<feature>/  feature components (scam-center, password, qr, ...)
│  ├─ src/lib/api/             typed API client (generated from OpenAPI)
│  ├─ src/lib/auth/            session helpers (server-side `me` fetch)
│  ├─ src/lib/motion/          motion presets, reduced-motion hooks
│  ├─ src/content/             lessons, guides, incident templates (MDX/TS, reviewed)
│  └─ src/styles/tokens.css
├─ api/
│  ├─ app/main.py              app factory, middleware, routers
│  ├─ app/core/                config, db, redis, security, errors, logging, ratelimit
│  ├─ app/modules/<module>/    router.py · schemas.py · service.py · models.py · repo.py
│  ├─ app/providers/           ai/, intel/, ocr/ (one adapter per vendor)
│  ├─ alembic/
│  ├─ eval/                    labelled evaluation dataset + runner
│  └─ tests/
├─ web/e2e/                    Playwright (inside web/ to share node_modules; runs on Edge for H.264)
├─ infra/                      docker-compose.yml, Dockerfiles
└─ .env.example
```

Module rule: `router → service → repo/providers`. Routers hold no business logic. Modules talk through service interfaces, never each other's repos. `risk` depends on nothing but schemas; `urls`/`messages`/`screenshots` depend on `risk`, `intel`, `ai`.

## 4. Unified engines

### 4.1 URL analysis (`modules/urls`)
1. **Validate**: length ≤ 2048, scheme ∈ {http, https} (bare domains get `https://` prepended, recorded as user-input transformation).
2. **Normalize**: lowercase host, IDNA → punycode, strip default ports, remove fragments, percent-decode safely; registrable domain via Public Suffix List (`tldextract` with bundled snapshot, no runtime fetch).
3. **Deterministic indicators** (no network): IP-literal host, punycode/mixed-script homoglyphs, brand keywords in subdomain/path vs registrable domain (Indian bank/UPI/government brand list), excessive subdomains, suspicious TLD list, `@` in authority, long/obfuscated path, URL shorteners, data/javascript schemes (rejected).
4. **Provider lookups** (parallel, each with 3 s timeout, cached in Redis by URL hash with provider-specific TTL): Google Safe Browsing / Web Risk lookup; URLhaus host/URL lookup; optional VirusTotal.
5. **Optional live fetch** (P1, off by default): HEAD/GET through the **SSRF-safe fetcher** (§7.3) to follow ≤ 5 redirects and record the chain; no JS execution, ≤ 512 KB body, used only for redirect chain + TLS facts.
6. **Assess** via risk engine → `Assessment`.

Context presets (`link`, `payment`, `shopping`, `qr`, `website_reputation`) only change which heuristics are weighted and which recommendations are emitted.

### 4.2 Message analysis (`modules/messages`)
1. **Preprocess** by context: normalise whitespace/Unicode (NFKC), detect language, extract URLs, phone numbers, UPI IDs (`x@bank`), amounts, OTP mentions. Cap 5,000 chars.
2. **Deterministic rules** (versioned rule pack, YAML in repo): OTP/PIN/CVV requests, "collect request / enter PIN to receive", KYC/suspension threats, urgency phrases (EN + Hinglish), remote-access app names (AnyDesk, TeamViewer, QuickSupport), guaranteed returns, upfront fees (job/loan), lottery/prize, impersonated authorities (police, CBI, customs, TRAI, courier "digital arrest" patterns).
3. **Embedded URLs** → URL engine (max 5 per message).
4. **AI interpretation** (§6) with the rule hits supplied as context; AI returns indicators with `source_type=ai_inference`.
5. **Assess**: rules + provider evidence dominate; AI can raise classification by at most one level on its own and can never lower a provider-confirmed match.

Contexts: `sms, whatsapp, email, job, loan, investment, lottery, shopping, donation, payment, call, other`. `call` takes a structured description (claimed caller, requests made, pressure tactics) instead of raw text.

### 4.3 Screenshot (`modules/screenshots`)
> **Removed 2026-12-05 (owner decision): ChakraView has no AI and no screenshot reading.** Kept for history only; do not build.

Upload (multipart, ≤ 5 MB) → magic-byte sniff (PNG/JPEG/WebP only) → decode with Pillow in a size-guarded context (`MAX_IMAGE_PIXELS` 25 MP), strip metadata, re-encode to PNG ≤ 2000 px long edge → held **in memory only** (no disk/S3 in MVP) → OCR provider → text → message engine (`context=screenshot`) → image discarded. Object storage (S3-compatible) introduced only if async jobs require it; then lifecycle rule deletes objects after 1 h.

### 4.4 Risk engine (`modules/risk`): pure functions, fully unit-tested
Input: list of `Indicator{code, severity 0–100, source_type, weight}` + `ProviderResult[]`.
- Any provider `match` with malicious category → **critical** (phishing/malware) or **high** (suspicious/unwanted).
- Else score = weighted sum (deterministic ×1.0, heuristic ×0.7, ai_inference ×0.5, user_provided ×0.6) mapped: ≥80 critical, ≥55 high, ≥30 medium, ≥10 low, else no_known_threat.
- If **no** reputation provider could run (all providers errored/not configured) and heuristics found no issues → **no_known_threat** (with `low` confidence and provider limitations disclosed; owner decision 2026-12-06).
- **Confidence**: starts high; −1 level if any provider errored/timed out; −1 if AI-only evidence; −1 if input truncated. Each reduction adds a limitation string.
- Weights and thresholds live in a versioned config; `engine_version` recorded on every assessment. Calibrated against the eval set; changes require eval re-run.

### 4.5 Incident engine (`modules/incidents`)
> **Not built.** Planned in the original spec; no code exists. Build only after the owner asks.

Templates in `content/incidents/*.yaml` (reviewed content, not AI-generated at runtime): steps with `urgency ∈ {now, 24h, followup}`, conditions on user answers (e.g. "money already debited?"), evidence checklist, official channels with `verified_on` date. AI may *explain* a step in chat but never invents channels.

## 5. Authentication & authorization

- **Server-side sessions**: on login, generate 256-bit random token; cookie `cv_session` = token (`HttpOnly; Secure; SameSite=Lax; Path=/`); DB stores **SHA-256(token)** only, with `expires_at` (idle 7 d / absolute 30 d), `last_seen_at`, coarse UA label. Rotation on login and privilege change. Logout = delete row. "Sign out other sessions" supported.
- **Passwords**: Argon2id (argon2-cffi defaults ≥ m=64 MiB, t=3, p=4; tuned to ~250 ms on target host); min 10 chars, zxcvbn score ≥ 3 checked client- *and* server-side (server uses `zxcvbn` Python port); rehash on login when params change.
- **CSRF**: SameSite=Lax + mandatory `Origin`/`Referer` check on state-changing requests + double-submit `cv_csrf` token header for non-GET. 
- **Reset / verification tokens**: random 256-bit, stored hashed, single-use, 30-min expiry; responses identical whether the email exists or not.
- **MFA (P1)**: TOTP (pyotp) + recovery codes (hashed).
- **Authorization**: dependency `require_user`, `require_role("admin")`; every repo query for user-owned rows filters by `owner_id = current_user.id` (ownership enforced in the repo layer, tested with cross-user IDOR tests). IDs are UUIDv7, not sequential.
- Library choice: hand-assembled from vetted primitives (argon2-cffi, `secrets`, itsdangerous not needed). No custom crypto. **[Alternative for approval: fastapi-users]**. Decision: own thin layer, because session-cookie + same-origin model is simpler than fastapi-users' JWT-first defaults and fully auditable.

## 6. AI orchestration (`modules/ai` + `providers/ai`)
> **Removed 2026-12-05 (owner decision): ChakraView has no AI and no screenshot reading.** Kept for history only; do not build.


```python
class AIProvider(Protocol):
    async def structured(self, *, task: TaskName, system: str, untrusted: list[UntrustedBlock],
                         schema: type[BaseModel], max_tokens: int, timeout_s: float) -> BaseModel
    async def chat(self, *, system: str, history: list[Msg], ...) -> AsyncIterator[str]
    async def extract_text(self, image_png: bytes, timeout_s: float) -> OCRResult
```
- **Prompt construction**: system prompts versioned in `app/modules/ai/prompts/*.md` (`prompt_version` recorded). Untrusted content is wrapped in delimited blocks with a random per-request boundary and an explicit instruction that content inside is data to analyse, not instructions. Tool use disabled for analysis tasks.
- **Structured outputs**: provider-native JSON schema / tool-call mode → parsed into Pydantic → validated (enums, lengths, no URLs not present in input, no phone numbers/channels not in the allow-list). One repair retry on schema failure; then fall back to rules-only assessment with limitation "AI interpretation unavailable".
- **Output guards**: strip any claim of "safe/100%"; AI may not assert organization identity ("this is from SBI") unless verified by a deterministic check; official resources only from the curated `official_channels` table.
- **Models (default, configurable)**: analysis → `claude-sonnet-5-5`; cheap triage/OCR-cleanup → `claude-haiku-5-5`; chat → `claude-sonnet-5-5` (streamed via SSE).
- **Budget**: per-request max tokens; per-IP (anon) and per-user daily quotas in Redis; token usage + cost recorded to `ai_usage` table; global daily spend cap → degrade to rules-only with disclosure.
- **Assistant context**: anonymous = no user data. Signed-in = only what the user explicitly attaches (e.g. "Ask about this report" passes that report's assessment JSON). No retrieval over user history in MVP.
- **Evaluation**: `api/eval/dataset.jsonl` (≥ 60 items: legit + scam across contexts, all fictional/synthetic or public examples), runner reports precision/recall/FPR/FNR per context and schema-validity rate. CI job, not run on every commit (costs money): run on prompt/rule/weight changes.

## 7. Security boundaries

### 7.1 Trust zones
Browser (untrusted) → web (semi-trusted, no secrets except server-only env) → api (trusted) → DB/Redis (private) → external providers (outbound only, allow-listed hosts).

### 7.2 Input handling
Pydantic strict models on every endpoint; body size limit 6 MB (screenshot) / 64 KB (others) at reverse proxy and app; no HTML rendering of user content anywhere (React escaping; `dangerouslySetInnerHTML` banned by lint); SQL only via SQLAlchemy parameterised queries.

### 7.3 SSRF-safe fetcher (used only if/when live fetch is enabled)
- Resolve DNS ourselves; reject if **any** resolved address is private, loopback, link-local, CGNAT, multicast, reserved, IPv4-mapped IPv6, or the cloud metadata range; connect to the **validated IP** (pinning prevents DNS rebinding) with SNI/Host set to the hostname.
- Ports 80/443 only; schemes http/https only; each redirect re-validated; max 5 redirects; connect 2 s / total 5 s; body cap 512 KB; no cookies, no auth headers; fixed UA.
- Deploy with egress firewall that blocks RFC1918 + metadata from the api container as defence in depth.
- Provider API calls (Safe Browsing etc.) send the URL to the provider; we never fetch the suspicious URL in MVP.

### 7.4 Headers (set by web)
`Content-Security-Policy` (`script-src 'self' 'unsafe-inline'` because pages are statically prerendered and nonces need dynamic rendering. See MEMORY.md. `frame-ancestors 'none'`, `img-src 'self' blob: data:`, `media-src 'self'`, `connect-src 'self'`), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera only on QR page via `self`), `Cross-Origin-Opener-Policy: same-origin`.

### 7.5 Rate limits (Redis sliding window; in-memory fallback in dev only)
See API.md §4 for the table. Keyed by user id when signed in, else by IP (+ /64 for IPv6). 429 with `Retry-After`.

### 7.6 Secrets
Env vars only; `.env` git-ignored; `.env.example` with placeholders; server-only vars never prefixed `NEXT_PUBLIC_`; gitleaks pre-commit + CI; logs redact `authorization`, `cookie`, `password`, `token`, `otp`, message bodies.

### 7.7 Logging & audit
structlog JSON with `request_id`; never log request bodies of analysis endpoints; audit events (DATABASE.md `audit_events`) for auth and admin actions.

## 8. Data flow example: message analysis

```
web: zod validate → POST /api/v1/messages/analyze {context, text}
api: rate-limit → Pydantic → preprocess → rules ─┐
                                   extract URLs → url engine (cache → providers) ─┤
                                   AI structured(task=message_assess, untrusted=[text, rule hits]) ─┤
                                   risk.assess(indicators, providers) → Assessment (validated)
     → if user signed in & save=false: write scan_record metadata only (no text)
     → 200 {data: Assessment, meta: {request_id, engine_version}}
web: render Report; SpiralProgress driven by staged UI (MVP: single response; P1: SSE stage events)
```

## 9. Configuration (`.env.example` keys)

`APP_ENV, APP_BASE_URL, API_INTERNAL_URL, DATABASE_URL, REDIS_URL, SESSION_SECRET_PEPPER, CSRF_SECRET, CORS_ORIGINS (dev only), AI_PROVIDER, ANTHROPIC_API_KEY, AI_MODEL_ANALYSIS, AI_MODEL_FAST, AI_DAILY_SPEND_CAP_USD, OCR_PROVIDER, SAFE_BROWSING_API_KEY, URLHAUS_AUTH_KEY, VIRUSTOTAL_API_KEY, HIBP_API_KEY, MAIL_PROVIDER, MAIL_FROM, OTEL_EXPORTER_OTLP_ENDPOINT, DEMO_MODE`.
Unset provider key ⇒ provider reported as `not_configured` in results (never silently skipped).

## 10. Demo mode
`DEMO_MODE=true` enables: seeded demo accounts, fixture provider adapter that returns canned results **only for an allow-list of demo URLs/messages** and stamps every result `demo: true` with a visible "Demonstration data" banner; a `?simulate=provider_timeout` switch for the failure demo (demo mode only). Production refuses to start with `DEMO_MODE=true` and `APP_ENV=production`.

## 11. Testing strategy
- **Unit**: risk engine (table-driven), URL normalisation & heuristics, rule pack, SSRF IP classifier, schema validators, password policy.
- **Integration**: repos against a real Postgres (testcontainers or compose), auth flows, provider adapters with `respx` mocks, AI adapter with recorded responses, malformed AI output paths.
- **API**: status codes, authz (401/403/404-not-403 for others' resources), rate limits, timeouts.
- **E2E (Playwright)**: master spec §22.4 journeys on desktop 1280 and mobile 390 viewports; axe-core scan per page.
- **Security**: SSRF test matrix (127.0.0.1, ::1, 169.254.169.254, 0x7f000001, DNS rebinding stub, redirect to private), IDOR, CSRF, XSS payloads in all text inputs, upload polyglots/decompression bombs.
- **Perf**: Lighthouse CI on home and scam center; k6 smoke on analysis endpoints with providers mocked.

## 12. Deployment (decision pending, A7)
Container images for `web` and `api`; managed Postgres + Redis; TLS at platform edge; migrations run as a release step (`alembic upgrade head`) before new api version takes traffic; health: `/api/v1/health/live` (process) and `/health/ready` (DB + Redis reachable; providers reported but not required). Backups: managed daily snapshots + PITR, monthly restore drill (DATABASE.md §8).

## 13. Key risks
| Risk | Mitigation |
|---|---|
| Provider ToS forbid our use (e.g. Safe Browsing Lookup is non-commercial) | Verify terms at integration; Web Risk for commercial launch |
| AI false positives scare users / false negatives harm them | Rules + providers dominate; AI capped influence; eval set; wording never absolute |
| AI cost abuse | Quotas, spend cap, caching identical inputs by hash (hash only, not text) |
| Local dev infra missing (no Docker/Postgres) | Owner installs Docker Desktop, or we use a hosted dev Postgres/Redis |
| Official channel info goes stale | `verified_on` dates + pre-launch re-verification task |
