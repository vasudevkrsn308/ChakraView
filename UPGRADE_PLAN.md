# ChakraView V1 upgrade plan (Master Development Prompt V1.0)

Started 2026-12-06. Owner decisions on conflicts with earlier choices (asked before any change):

| Conflict | Decision |
|---|---|
| Tools behind sign-in? | **No.** Every check stays free without an account. Sign-in adds the Command Center, history, saved reports, notifications, profile and settings. |
| AI Assistant / screenshot scanning (removed earlier) | **Stay removed.** |
| New look | **Brief's blue/teal palette, Light/Dark/System, but keep the owner's per-language fonts.** |
| Vulnerability Center / Network Security (no real scanner) | **Left out.** Sidebar shows real tools only. |
| Theme switch animation | Owner's reference video: **ink-spill reveal** from the toggle (View Transitions + organic mask; instant with reduced motion; fade fallback). |
| Docker in the brief | Not used: virtualization is off on the dev machine (MEMORY.md). Hosted Vercel + Neon + Upstash instead. |

Open question for Phase 3: the intro video is 10 s. With no Skip button it must be ≤ 5 s
(WCAG 2.2.2). Options: trim/speed the video, or show a shorter cut.

## Phase 1 audit: what exists

**Works today (keep):** Next.js 16 + React 19 + Tailwind 4 web, FastAPI + Postgres (Neon) + Redis (Upstash) API,
7 languages, link/message/QR/call checks with evidence and limitations, URLhaus reputation, saved
reports and scan history, learning academy + practice game, guides, help + complaint assistant,
safety checkup, official alerts, password checker/generator, full auth (Argon2id, sessions,
CSRF, rate limits, reset by email, device list, export, delete), strict validation, audit log,
retention purge, 146 API tests + ~550 browser tests.

**Partly there:** light/dark tokens exist (system-driven) but no Light/Dark/System control;
`user_preferences` already has `theme`, `notify_in_app`, `notify_email_security` columns;
`users.email_verified_at` and `verify_email` token purpose exist but no verify flow;
dashboard exists but is a simple page inside the public site layout.

**Missing:** app shell (sidebar/topbar), Command Center layout and charts, notifications (in-app
and push), profile fields (display name, avatar), settings sections (appearance, notifications,
privacy, accessibility), public FAQ, landing page product previews, email verification screen.

**Generic / to redesign:** landing page is a stack of similar cards; dashboard is a list page.

## Phases

1. Audit + plan (this file).
2. Design foundation: blue/teal tokens for both themes, Light/Dark/System control persisted
   (cookie + account preference, no flash), ink-spill theme transition.
3. Intro (no Skip, ≤ 5 s) and landing page: hero with real dashboard preview, modules,
   benefits, privacy, FAQ accordion (7 categories, true answers), footer.
4. Auth: email verification screen + flow (sends via Resend; only delivers to the owner until a
   domain is verified), consistent error states, route protection for app pages.
5. App shell: collapsible sidebar (Overview, Scam Detection, Password Security, Reports &
   Analytics, Learning; Account: Profile, Settings, Notifications), topbar with search,
   notifications, theme, profile; mobile drawer.
6. Security Command Center: real metrics only (scans by risk over time, recent activity,
   alerts from the user's own high-risk results, learning progress, habit score from the
   checkup, clearly labelled); quick actions to real tools.
7. Modules: unify checks under Scam Detection with history; password tools.
8. Account: profile (display name, avatar), settings centre, in-app notifications (table +
   API), web push (service worker + VAPID keys; owner must add keys) with honest delivery status.
9. Responsive + motion pass (ten principles, reduced motion).
10. QA: types, lint, build, API + browser tests, axe, console/network checks, visual audit.

Each phase ends with tests passing and a commit.
