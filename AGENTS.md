# AGENTS.md: Rules for coding agents working on ChakraView

These rules are permanent. They apply to every change, by any agent or human.

## 0. Before you change anything
1. Read the relevant source-of-truth docs: PRD.md (what), DESIGN.md (look/UX), ARCHITECTURE.md (how), DATABASE.md (data), API.md (contracts), TASKS.md (current task), MEMORY.md (decisions and open problems).
2. Inspect the existing code you will touch and its callers. Do not rewrite working code that is unrelated to the task.
3. If docs conflict with each other or with the request, **stop and report the conflict**. Do not silently pick one.
4. Work on one TASKS.md item at a time. Keep the app runnable after each.

## 1. Never fake functionality
- No button without a working action. No hardcoded "live" results, metrics, alerts, testimonials or accuracy numbers.
- Demo fixtures only behind `DEMO_MODE`, stamped `demo: true`, visibly labelled in the UI.
- An integration is "done" only after a real call to the real provider succeeded and is covered by a test with recorded/mocked responses.
- Never output "safe", "100%", "guaranteed", "certainly legitimate". Use the six classifications.

## 2. Project structure
- `web/` Next.js · `api/` FastAPI · `web/e2e/` Playwright · `infra/` containers · `assets/brand/` originals (read-only).
- Backend module layout: `router.py → service.py → repo.py / providers`. Routers: no business logic. Repos: the only place with SQL. Providers: the only place with vendor SDK/HTTP calls.
- Shared engines (URL, message, screenshot, risk, incident, AI) are the **only** implementations. New tools are presets/contexts over them. Duplicated detection logic is a review blocker.

## 3. Naming
- Python: `snake_case` functions/modules, `PascalCase` classes, `UPPER_SNAKE` constants. Pydantic models end in `In`/`Out` at the API boundary.
- TypeScript: `camelCase` vars/functions, `PascalCase` components/types, files `kebab-case.tsx`, one component per file for design-system components.
- Indicator codes: `UPPER_SNAKE` (e.g. `OTP_REQUEST`), stable once shipped.
- Product name is always **ChakraView**.

## 4. Type safety & validation
- TS `strict: true`, no `any` (use `unknown` + narrowing). Python: type hints everywhere, **pyright strict** on `app/` (`npx pyright@1.1.414` from `api/`; mypy can't run under Smart App Control). Run Python tools as `api/.venv/Scripts/python.exe -m <tool>` (see MEMORY.md).
- Validate on the server with Pydantic (strict mode) for every input; client zod validation is UX only.
- API types in `web/src/lib/api` are generated from OpenAPI. Do not hand-write duplicates.

## 5. Error handling
- Raise domain errors (`AppError(code, message, status)`); the global handler formats them per API.md §1. Never return stack traces or internal messages.
- Every external call has a timeout and a defined failure path that results in a disclosed limitation, never a fabricated success.
- UI: every data-fetching component handles loading, empty, error, partial, and rate-limited states.

## 6. Security
- No secrets in code, tests, fixtures, logs or `NEXT_PUBLIC_*`. `.env` is git-ignored; update `.env.example` (placeholders only) when adding a variable.
- Never log request bodies of analysis/auth endpoints, passwords, tokens, OTPs, cookies, message text.
- SQL only through SQLAlchemy with bound parameters. No string-built SQL.
- No `dangerouslySetInnerHTML`, `eval`, or rendering user content as HTML/Markdown-with-HTML.
- Never fetch user-supplied URLs except through the SSRF-safe fetcher.
- User-owned data: access only through `*_for_owner` repo methods. Add an IDOR test for every new owned resource.
- Untrusted content sent to AI goes only in `UntrustedBlock`s via the AI orchestration module. Never concatenate it into system prompts.
- Passwords for the strength checker/generator never leave the browser. Generator uses `crypto.getRandomValues` with rejection sampling.

## 7. Dependencies
- Before adding one: check it is maintained (release < 12 months), licence compatible (MIT/Apache/BSD/ISC/MPL), size impact (web), and that an existing dependency can't do it. Record the decision in MEMORY.md.
- Pin versions (lockfiles committed). Look up current docs (ctx7) before using a library API.
- One component framework (Radix + Tailwind), one icon set (Lucide), one animation lib (motion).

## 8. Database
- Every schema change = Alembic revision, reviewed, with downgrade where non-destructive. Update DATABASE.md in the same change.
- No new table/column without a PRD requirement. Store metadata, not submitted content.

## 9. API
- Every endpoint: purpose, schemas, auth, rate-limit bucket, error codes, tests. Update API.md in the same change.

## 10. Frontend & design
- Use tokens from `web/src/styles/tokens.css`; no raw hex in components.
- Server Components by default; `"use client"` only for interactivity.
- Respect `prefers-reduced-motion` via `lib/motion` helpers. No infinite decorative animation.
- Run the DESIGN.md §14 anti-generic checklist on any new page.
- Accessibility is part of done: keyboard path, labels, focus, contrast, axe clean.

## 11. Testing (part of every task, not after)
- Backend: pytest unit + integration for new logic; API tests for status codes/authz/rate limits.
- Frontend: Playwright for any new user journey; axe check.
- Run the relevant suites and report **actual** results. Never delete or weaken a test to make it pass; never skip validation to make a flow work.
- Changes to rules, weights or prompts require an eval run (`api/eval`), with results recorded in MEMORY.md.

## 12. Documentation & memory
- Same change updates the affected doc(s). Record decisions, deviations and known limitations in MEMORY.md; update TASKS.md status.

## 13. Git
- Small, focused commits; Conventional Commits (`feat(urls): …`, `fix(auth): …`). No commits of `.env`, generated build output or large binaries other than approved brand assets.
- Do not commit, push, or open PRs unless asked by the project owner.
- Never force-push shared branches. Never rewrite history on main.

## 14. Decisions that need owner approval
Product scope changes, removed features returning, new external providers, data retention changes, auth model changes, anything that sends user content to a new third party, hosting choice, paid services.
