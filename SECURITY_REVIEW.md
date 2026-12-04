# ChakraView: Security Review

**Date:** 5 Dec 2026 · **Scope:** web app (Next.js 16), API (FastAPI), Neon Postgres, Upstash Redis, local config.
**Method:** dependency audit, secret scan of all git history, code review against master spec §15 and Prompt 16, and live probes against the running app.
**Verdict for this stage:** all confirmed issues fixed. Remaining items are launch-time setup or accepted, documented trade-offs (below).

## Automated checks

| Check | Result |
|---|---|
| `npm audit` (web, production deps) | 0 vulnerabilities |
| `npm audit` (repo root, Neon tooling) | 0 vulnerabilities |
| `pip-audit` (API runtime deps) | No known vulnerabilities |
| Secret patterns across every commit (Neon/Upstash/Resend/Google/Anthropic keys, DB URLs with passwords) | None found |
| `.env`, `api/.outbox` tracked by git | No (ignored) |
| Regex denial-of-service: worst crafted 5,000-char message through all scam rules | 88 ms (no catastrophic backtracking) |

## Findings and fixes

| # | Severity | Finding | How it was found | Fix | Test |
|---|---|---|---|---|---|
| 1 | **High** | Per-IP rate limits could be bypassed by sending a fake `X-Forwarded-For`; Next's rewrite proxy forwards it verbatim and the API trusted the first entry. Unlimited checks/sign-ups per IP; login guessing limited only by the per-email limit. | Live probe: two spoofed IPs created two fresh limiter buckets in Upstash | API never trusts forwarding headers (`app/core/client_ip.py`). Web `src/proxy.ts` strips client address headers and adds `x-cv-client-ip` from the hosting platform's trusted header plus `x-cv-proxy-auth` (shared secret). API trusts the address only when the secret matches; otherwise uses the socket peer. Production refuses to start without `PROXY_SHARED_SECRET`. | `test_spoofed_forwarded_for_cannot_dodge_limits`, `test_client_ip_header_trusted_only_with_shared_secret` |
| 2 | **Medium** | Open redirect after sign-in: `?next=/<TAB>/evil.com` passed the `/`-prefix check; browsers strip tabs, making `//evil.com`. Usable in phishing ("sign in to ChakraView" → attacker site). | Code review of `safeNext` | Reject control characters and backslashes, parse with `URL` and require the origin to be unchanged | E2E `sign-in redirect can't be pointed at another website` |
| 3 | Low | Password-reset code was in the query string (`?token=`), which ends up in hosting/CDN access logs. | Code review | Link now uses the fragment (`#token=`), which browsers never send to servers. Page strips it from the address bar. Old `?token=` links still work. | `test_unknown_and_known_emails_get_identical_answers`, E2E reset journey |
| 4 | Low | CSRF cookie's `Secure` flag followed the internal hop's scheme (http behind a proxy), so it would be sent without `Secure` in production. | Code review | `Secure` follows the public `APP_BASE_URL` (https in production), same as the session cookie | Covered by config; verify at launch |
| 5 | Low | A locked account answered with a different message than a rate-limited unknown email, revealing that the account exists. | Code review | Identical "Too many requests…" message | `test_account_locks_after_repeated_failures` |

## Verified OK (no change needed)

- **Passwords:** Argon2id (argon2-cffi defaults), run off the event loop. Never logged. Dummy-hash verification for unknown emails (no timing difference).
- **Sessions:** 256-bit random tokens stored as HMAC-SHA256 with a server pepper. Cookie `HttpOnly; SameSite=Lax; Secure` (production). Idle 7 d / absolute 30 d. Revocation, sign-out-other-devices, password change/reset sign out other sessions.
- **CSRF:** enforced in middleware on every unsafe `/api/v1` call (double-submit + Origin check), including login and register.
- **Access control:** every owned record is queried by `owner_id`; other users' records return 404 (tested for reports, scans, saving). Learning lesson IDs allow-listed.
- **Password reset:** same answer for unknown emails, email sent after the response, 30-min single-use hashed tokens, newest link only, 3/h per email + 10/h per IP.
- **Input:** strict Pydantic schemas (`extra="forbid"`), body limits (64 KB; 413 tested), unsafe URL schemes rejected, no request bodies or message text in logs, errors never echo input or stack traces (tested).
- **Output/XSS:** React escaping everywhere. The only `dangerouslySetInnerHTML` is the static first-party intro script. The reset email HTML-escapes the link. The complaint summary renders as text.
- **SQL:** SQLAlchemy with bound parameters only. No string-built SQL.
- **SSRF:** the URL checker never fetches the submitted URL; reputation providers are not yet connected (will send URLs to fixed provider hosts only).
- **Headers:** CSP (`frame-ancestors 'none'`, `object-src 'none'`, `connect-src 'self'`), `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP, HSTS in production (tested).
- **Privacy:** checks store metadata only (never message text; tested). Complaint assistant and password tools are browser-only (tested: typed details never appear in any request). Data export and account deletion (cascade) work.
- **Secrets:** env only, `.env` git-ignored, production refuses missing pepper/secrets, `RATE_LIMIT_MULTIPLIER`, a non-Resend mailer or `DEMO_MODE`.

## Remaining items (not bugs; tracked for launch)

| Priority | Item | Plan |
|---|---|---|
| Done (dev/test) | ~~The app connected to Neon as the database **owner** role.~~ Now connects as `chakraview_app` (DML only; `SELECT, INSERT` on `audit_events`; no DDL/TRUNCATE/roles), created by `app/scripts/app_role.py`; migrations use the owner. Proven by `tests/test_db_privileges.py`. | Production: run the script and switch `DATABASE_URL` at launch (RUNBOOK.md §4). |
| Medium | No **email verification** yet: someone could register with another person's email (the real owner can still take it over via "Forgot password"). | Add verification once Resend is connected (end-of-project sign-ups). |
| Low | CSP allows inline scripts (pages are statically prerendered, so nonces aren't possible; documented in MEMORY.md). | Revisit nonce-based CSP for dynamic routes. XSS defence today relies on React escaping and no user HTML. |
| Low | Duplicate sign-up returns 409 (reveals that an email is registered). | Accepted while there's no email provider; switch to the silent flow with email verification. |
| Low | Rate limiter fails open for non-auth endpoints if Upstash is unreachable (fails closed for auth). | Accepted; add an alert in monitoring. |
| Ops | Request logging, smoke check and backup drills done (RUNBOOK.md). Still: uptime monitor, daily snapshot schedule, production secrets (`SESSION_SECRET_PEPPER`, `CSRF_SECRET`, `PROXY_SHARED_SECRET`, `CLIENT_IP_HEADER`), production migrations. | Launch checklist. |
| Legal | Privacy Policy and Terms are drafts. | Lawyer review before public launch. |

## Test status after fixes

API **93 passed** (ruff and pyright strict clean) · Web E2E **166 passed** on Edge desktop and mobile.
