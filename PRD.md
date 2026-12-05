# ChakraView — Product Requirements Document

> Status: **v0.1 — approved by owner 2026-12-04** · Last updated: 2026-12-04
> Source: ChakraView Master Specification ("prompt 3"). Assumptions are marked **[A]** and listed in §14.

---

## 1. Problem

Indian internet users face a high and growing volume of fraud attempts: UPI collect-request scams, fake KYC/bank messages, job and investment scams, phishing links, impersonation calls and QR-code deception. Existing tools are either built for security professionals (jargon-heavy dashboards, raw threat feeds) or are scattered across government portals and bank FAQs. An ordinary person holding a suspicious message has no single place that answers: *"Is this a scam, how sure are you, and what do I do right now?"*

## 2. Value proposition

**ChakraView — Cybersecurity for Everyone.**
One place where anyone can paste, upload or describe something suspicious and get an evidence-backed, plain-language assessment with clear next steps, plus guided help when something has already gone wrong.

Differentiators:
1. **Explainability first** — every result shows what was checked, what was found, the evidence source, confidence, and what remains uncertain.
2. **India-first** — UPI, KYC, bank-impersonation, job/loan/investment scam patterns; Indian reporting channels (1930 helpline, cybercrime.gov.in) **[A: verify before launch]**.
3. **Honest about limits** — never "100% safe"; provider outages are disclosed, never papered over.
4. **Action-oriented** — every result ends in concrete next steps; incident workflows for "it already happened".

## 3. Target users & personas

| Persona | Context | Primary need |
|---|---|---|
| **Priya, 24, student / first job** | Receives job offers on WhatsApp/Telegram | "Is this job offer real?" |
| **Ramesh, 52, shopkeeper** | Accepts UPI daily; gets "refund" and collect requests | "Did I just get scammed? What now?" |
| **Kamala, 68, retired teacher** | Gets "KYC expiring" SMS and bank calls | Simple, large, step-by-step guidance |
| **Arjun, 35, working professional** | Phishing emails, password reuse | Quick checks, account hardening |
| **Parent** | Wants to teach children safe habits | Age-appropriate learning (no child accounts in MVP) |
| **Small business owner** | Payment links, fake vendor invoices | Payment-link and message checks |

## 4. Product principles

AI-first · India-first · Citizen-first · Privacy-first · Action-first.
Every assessment answers the **eight questions**: what was submitted, what was analyzed, what was found, why it matters, how serious, what evidence, what to do next, what remains uncertain.

## 5. Roles & permissions

| Role | Can | Cannot |
|---|---|---|
| **Anonymous visitor** | Use public tools (URL, message, QR, password tools, learning, guides, alerts, AI assistant with stricter quota) | Save reports, see history, incidents |
| **Registered user** | All public tools + save reports, scan history, incidents, learning progress, risk score, settings, data export/delete | Access other users' data |
| **Moderator** | Manage scam-alert and learning content | Read any user's scans, incidents, messages |
| **Administrator** | Moderator rights + user account status, provider status, audit log review | Read user-submitted content or passwords (never stored) |

All checks are server-side. Frontend role checks are cosmetic only.

## 6. Core user journeys

### J1 — First visit
Open site → intro logo animation (once per browser, skippable, reduced-motion aware) → public home → "What would you like to check?" → pick an input.

### J2 — Check a suspicious link (anonymous)
Paste URL → client validation → backend normalizes, applies SSRF-safe checks, queries configured reputation providers, runs heuristics → report page with classification, evidence (labelled by source type), confidence, limitations, next steps.

### J3 — Analyze a suspicious message
Pick context (SMS / WhatsApp / email / job / loan / investment / lottery / shopping / donation / payment / other) → paste text → unified message engine: deterministic rules + embedded-URL analysis + AI interpretation → report.

### J4 — Screenshot
Upload image (PNG/JPEG/WebP, ≤ 5 MB) → preview → consent notice naming the OCR/AI provider → extract text → message engine → report. Image deleted after processing.

### J5 — QR code
Upload or capture QR image → decoded **in the browser** → destination shown, never auto-opened → URL sent to URL engine → report.

### J6 — Suspicious call
Describe call: claimed caller type, what they asked for, pressure used → message engine with `call` context → report + "safe way to end the call / verify independently" guidance.

### J7 — Register / sign in → dashboard
Register (email + password) → verify email **[A: MVP may skip email verification in demo mode]** → dashboard. New user sees onboarding checklist, not fake stats.

### J8 — Save and revisit
After any analysis a signed-in user can save a report → appears in Reports and Recent scans → can delete it.

### J9 — Something already happened
Incident Response → choose scenario (money lost via UPI, account hacked, lost phone, shared OTP, identity misuse, clicked phishing link) → prioritized steps (do-now / within-24h / follow-up), evidence checklist, reporting channels → optionally save as incident record with status.

### J10 — Learn
Academy → category → lesson (objective, explanation, example, takeaway, knowledge check) → progress saved for signed-in users. Scam simulator: fictional, clearly labelled scenarios.

### J11 — Ask ChakraView AI

> **Removed from scope 2026-12-05 (owner decision).** ChakraView ships without AI: no assistant, no AI interpretation stage, no AI screenshot reading. Kept below for history only.
Chat page with suggested questions → structured answer (short answer, explanation, actions, limitations, official resources) → links into relevant tools.

### J12 — Account settings
Change password, enable TOTP MFA **[A: post-MVP]**, view/revoke sessions, notification preferences, language, export data, delete account.

## 7. Functional requirements

Feature numbers follow the master spec. **P0 = MVP (hackathon demo), P1 = next, P2 = later.**

### 7.1 Shared engines (P0 — everything depends on these)
- **FR-E1 URL analysis service** — validate, normalize (IDN/punycode), extract registrable domain, heuristics, provider lookups, assessment.
- **FR-E2 Message analysis service** — context-aware preprocessing, deterministic indicators, embedded-URL extraction → FR-E1, AI interpretation, assessment.
- **FR-E3 Screenshot/file service** — validation, safe decode, OCR, temp storage, deletion.
- **FR-E4 Risk assessment engine** — single schema (§9), merges evidence, computes classification + confidence.
- **FR-E5 Incident response engine** — template-driven workflows.
- **FR-E6 AI orchestration** — one provider interface, structured outputs, validation, quotas.

### 7.2 Feature matrix

| # | Feature | Engine | Priority |
|---|---|---|---|
| 1 | Link Safety Checker | E1 | P0 |
| 2 | Unified Scam & Phishing Detector | E2 | P0 |
| 3 | Password Protection Center (strength, generator, education, MFA guide) | client-only | P0 |
| 4 | Data Breach Checker | provider | P1 (needs paid provider key) **[A]** |
| 5 | Device Security Checker (guided) | checklists | P1 |
| 6 | Social Media Security | content | P1 |
| 7 | Account Privacy Checker (guided) | checklists | P1 |
| 8 | Identity Theft Protection | content + E5 | P1 |
| 9 | UPI Scam Protection | content + E2 | P0 (content) |
| 10 | Payment Link Checker | E1 + payment context | P0 |
| 11 | Online Shopping Safety | E1 + shopping context | P1 |
| 12 | Investment Scam Detector | E2 + financial context | P0 (as E2 context) |
| 13 | Banking Safety Assistant | content + E2 | P1 |
| 14 | SMS Scam Detection | E2 | P0 |
| 15 | Call Scam Detection (**retained**) | E2 `call` context | P0 |
| 16 | WhatsApp Safety Center | E2 + content | P1 |
| 17 | QR Code Safety Checker | client decode + E1 | P0 |
| 18 | App Safety Checker (guided, permissions explainer) | content | P2 |
| 19 | ~~ChakraView AI Assistant~~ (removed 2026-12-05, owner) | E6 | — |
| 20 | Screenshot Scam Analyzer | E3 + E2 | P0 |
| 21 | Cyber Complaint Guide | E5 | P0 |
| 22 | Scam Awareness Intelligence (verified alerts) | admin-curated | P1 (empty state at P0) |
| 23 | Personal Cyber Risk Score | scoring | P1 |
| 24 | Learning Academy | content | P0 (3–4 lessons), P1 full |
| 25 | Interactive Scam Simulator | content | P1 |
| 26 | Children's Online Safety (education only) | content | P2 |
| 27 | Senior Citizen Protection (mode + guides) | UI mode + content | P1 |
| 28 | Cybersecurity Emergency Guide | E5 | P0 |

The 47 smaller tools in master spec §10 are **entry points/presets** over these engines and content, surfaced via the Tools directory (grouped by intent), not as 47 nav items.

### 7.3 Explicitly out of scope (approved removals)
Profile Editor (standalone), Fake Profile Checker, Digital Footprint Checker, Family Safety Center. Must not reappear under other names. Basic account settings remain.

### 7.4 Not possible / not claimed
- Automatic call identification, call recording, interception.
- Device-level inspection beyond what a browser exposes (we label user-confirmed vs auto-detected).
- Malware analysis of installed apps.
- Submitting complaints to authorities (guidance only).
- Inspecting a user's social account settings (guidance only).

## 8. Non-functional requirements

| Area | Requirement |
|---|---|
| Security | OWASP ASVS L2-aligned; SSRF-safe URL fetching; Argon2id; server sessions; CSRF protection; rate limits on every costly endpoint |
| Privacy | Raw submitted content not stored by default; passwords never leave the browser; images deleted after processing; provider disclosure at point of submission |
| Accessibility | WCAG 2.2 AA; keyboard; screen-reader labels; reduced motion; senior mode |
| Performance | Home LCP < 2.5 s on 4G mid-range Android **[target, to be measured]**; URL analysis p95 < 6 s with providers; message analysis p95 < 10 s with AI |
| Reliability | Provider failure never yields a fabricated result; health endpoints; structured logs |
| Cost | Per-IP and per-user daily quotas on AI/OCR/provider calls |
| i18n | English at launch; architecture ready for Hindi and other Indian languages (Plex Devanagari font, string catalogues) **[A]** |
| Responsive | 360 px → 1920 px; mobile-specific layouts |

## 9. Assessment output (all engines)

`classification` ∈ {critical, high, medium, low, no_known_threat, unable_to_verify} · `summary` · `indicators[]` (each with `source_type` ∈ {provider, deterministic, heuristic, ai_inference, user_provided}) · `evidence[]` · `confidence` (low/medium/high + reason) · `providers[]` (name, status: ok/no_match/match/error/timeout/not_configured, checked_at) · `limitations[]` · `recommendations[]` · `analyzed_at`.
Never output "safe" or "100%". Full schema in API.md.

## 10. Page inventory

Public: Home, Tools directory, Scam Detection Center, Report view, AI Assistant, Learn (academy, lesson, simulator, quiz, glossary), Scam Alerts, Incident Response, Guides (UPI, banking, social, device, senior), About, Contact, Sign in, Register, Forgot password, Legal (Privacy, Terms, Cookies, Disclaimer, Data Retention, Security Disclosure).
Authenticated: Overview, Reports (history), Incidents, Learning progress, Safety report, Settings (security, sessions, notifications, privacy & data).
Admin: Alerts CMS, Lessons CMS, Provider status, Users, Audit log.

## 11. States (every page/tool)
Loading (skeleton or spiral progress with stage labels) · Empty (useful onboarding, never fake data) · Success · Partial (some providers failed — shown explicitly) · Error (human message + retry + request id) · Rate-limited (when to retry) · Unauthorized/Forbidden.

## 12. MVP (hackathon demo) boundary

**In:** intro animation; public home; Tools directory; Scam Detection Center with URL / message / screenshot / QR / call inputs; shared engines E1–E4 + E6; ≥1 real URL reputation provider + heuristics; real AI provider; report page; password checker + generator; AI assistant; incident response (6 scenarios) + complaint guide; 4 academy lessons; auth (register/login/logout/sessions); dashboard with real history + onboarding; save/delete reports; rate limiting; legal page drafts; demo mode clearly labelled; Playwright happy-path + pytest suites.

**Out of MVP:** breach lookup (needs paid key), MFA, full academy, simulator, risk score, alerts CMS UI (seeded via admin script instead), notifications beyond in-app, admin UI beyond provider status, regional languages.

## 13. Success criteria
- A first-time visitor completes a check and understands the result without help (validated in ≥5 hallway tests **[A]**).
- 100% of assessments include evidence source labels and limitations.
- Provider-failure demo shows disclosed, lowered-confidence result.
- Evaluation set (≥60 labelled samples) run and precision/recall recorded before quoting any accuracy.
- Zero critical/high findings open from the security audit at demo time.
- All P0 Playwright journeys pass on desktop and mobile viewports.

## 14. Assumptions needing approval

| # | Assumption | Default if not overridden |
|---|---|---|
| A1 | AI provider | Anthropic Claude (Sonnet 5.5 for analysis/chat, Haiku 5.5 for cheap classification), behind a provider interface |
| A2 | OCR | Claude vision (text extraction step), with local Tesseract as optional fallback; disclosed to user |
| A3 | URL reputation providers | Google Safe Browsing (or Web Risk for commercial), URLhaus; VirusTotal optional. Terms/limits verified at integration time |
| A4 | Breach lookup | Deferred to P1 (HIBP requires paid key) |
| A5 | Local dev infra | Docker Desktop for Postgres + Redis (not currently installed) |
| A6 | Email delivery (verification/reset) | Console/dev mailer in MVP; provider chosen before launch |
| A7 | Hosting | Undecided; architecture is container-ready |
| A8 | Languages | English first; Hindi P1 |
| A9 | Official channel facts (1930, cybercrime.gov.in, Sanchar Saathi Chakshu) | Included with "verified on <date>" stamp; re-verified before launch |
