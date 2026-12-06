# ChakraView

**Free, India-first scam checker.** Check suspicious links, messages, QR codes and phone calls in
7 Indian languages, see the evidence behind every result, and know what to do next. No account
needed: your history, saved reports and settings stay private on your own device.

Languages: English, हिन्दी, मराठी, বাংলা, தமிழ், తెలుగు, ગુજરાતી

## What it does

- **Four checks**: links (address analysis + the public URLhaus list), messages (SMS, WhatsApp,
  email, job, loan, payment), QR codes (read on the device, never uploaded) and phone calls you describe.
- **Honest results**: six risk levels, never "100% safe"; every warning sign shows its source and
  what couldn't be verified.
- **Private dashboard** (kept in the browser): overview, analytics (7/30/90 days), workspace with
  safety to-dos, saved reports, history, notifications, profile with built-in avatars, settings,
  download or erase all data.
- **Learn & help**: safety guides, lessons with quizzes, a scam-or-genuine practice game, a safety
  checkup, a password checker/generator (runs only in the browser), emergency help and a complaint
  assistant for the 1930 helpline / cybercrime.gov.in.
- Light and dark themes, larger-text mode, keyboard and screen-reader friendly.

## Tech

- `web/`: Next.js 16, React 19, Tailwind CSS 4, Motion, three.js
- `api/`: FastAPI, Pydantic v2, SQLAlchemy (Postgres / Neon), Upstash rate limits
- `web/e2e/`: Playwright tests; `api/tests/`: pytest

## Run locally

Requirements: Node 18+, Python 3.12.

```bash
cp .env.example .env          # then fill in your own values (never commit .env)

cd api
python -m venv .venv
.venv/Scripts/python -m pip install -e ".[dev]"   # Windows path; use .venv/bin on macOS/Linux
.venv/Scripts/python -m alembic upgrade head
.venv/Scripts/python -m uvicorn app.main:app --port 8000

cd ../web
npm install
npm run dev                   # http://localhost:3000
```

Tests: `npx playwright test` in `web/`, `python -m pytest` in `api/`.

## Project docs

`PRD.md` (what), `DESIGN.md` (look), `ARCHITECTURE.md` (how), `API.md`, `DATABASE.md`,
`AGENTS.md` (rules for contributors), `MEMORY.md` (decisions).

## Getting help after a scam

Call **1930** (India's cybercrime helpline) straight away and report at
[cybercrime.gov.in](https://cybercrime.gov.in). ChakraView gives guidance; it is not an official service.
