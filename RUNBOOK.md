# ChakraView: Operations Runbook

What to do to keep the live site healthy, how to tell when it isn't, and how to get data back.
Commands run from `api/` with `.venv/Scripts/python.exe -m …` (see MEMORY.md for why).

## 1. Database accounts

| Account | Used by | Can do |
|---|---|---|
| Owner (Neon's project owner role, `DATABASE_URL_UNPOOLED`) | Alembic migrations, the role script, test cleanup | Everything |
| `chakraview_app` (`DATABASE_URL`, pooled) | The running API | Read/write rows on app tables. **Only add/read** the security log (`audit_events`). No dropping, altering, emptying (TRUNCATE) or creating tables, no creating roles, no access to `neon_auth`. |

After **every migration**, re-run the role script so new tables get the right permissions:

```
python -m app.scripts.app_role --owner-url "$DATABASE_URL_UNPOOLED" --password "<app role password>"
```

It is idempotent and prints the resulting grants (never the password). `tests/test_db_privileges.py` proves the app account is refused the dangerous statements.

## 2. Is the site healthy?

| Signal | Where | Healthy |
|---|---|---|
| `GET /api/v1/health/live` | uptime monitor, every 1–5 min | 200 |
| `GET /api/v1/health/ready` | uptime monitor | 200 with `database: ok`, `redis: ok` (503 = a dependency is down) |
| Access log `chakraview.access` | host logs | One JSON line per request: method, path, status, duration_ms, request_id. Never query strings, bodies or message text. Health checks log at debug level. |
| Error log | host logs | `unhandled_error` lines (with request_id) should be zero |
| Upstash | Upstash console | If Redis is unreachable the limiter fails **open** for checks, **closed** for sign-in. Alert on `/ready` 503. |

Neon free compute sleeps after 5 minutes idle; the first request after that takes a few seconds. The readiness check allows the database 10 s for this.

### Smoke check after every deploy

```
python -m app.scripts.smoke --base-url https://<your-site>
```

13 checks, like a visitor: API and dependencies up, home and key pages load, security headers (and HSTS on https), CSRF token, a fictional scam link and SMS are flagged high/critical, and a request without CSRF is refused. Exit code 0 = all passed; anything else = roll back or investigate. It never touches the database directly and sends no real personal data.

## 3. Backups and restore

Neon free plan: **6 hours** of point-in-time history. Beyond that we rely on daily snapshots.

### Daily snapshot (schedule at launch, e.g. 03:00 IST)

```
python -m app.scripts.snapshot create --branch production --keep 5
```

Makes `snap-production-<YYYYMMDD-HHMM>` (storage only, no compute) and deletes the oldest beyond 5. Needs `NEON_API_KEY` in the environment (or a signed-in Neon CLI). Free plan allows 10 branches: production + dev + test + 5 snapshots leaves one slot for a restore.

### Daily data clean-up (schedule at launch, together with the snapshot)

```
python -m app.scripts.purge --dry-run   # see what would change
python -m app.scripts.purge
```

Uses the owner connection (`DATABASE_URL_UNPOOLED`), because the app's role may not change the security log. Removes expired sign-ins and reset links, check history older than 180 days (never entries saved as reports), blanks shortened IP addresses in the security log after 90 days and deletes log rows after a year. Safe to run more than once. This is what the Privacy page relies on; if it stops running, old data is kept longer than the design says.

### Restore: something went wrong in the last 6 hours

Create a branch from production at a moment before the mistake (never overwrites production):

```
npx neon@9.13.0 api /projects/icy-night-23640808/branches -X POST -d '{"branch":{"name":"restore-<date>","parent_id":"<production branch id>","parent_timestamp":"2026-12-05T08:30:00Z"},"endpoints":[{"type":"read_write"}]}'
```

### Restore: older than 6 hours

```
python -m app.scripts.snapshot list
python -m app.scripts.snapshot restore --snapshot snap-production-20261205-0300 --name restore-20261205
```

Then either copy the needed rows back into production, or (whole-database disaster) point `DATABASE_URL` at the restored branch, re-run the role script against it, restart the API and run the smoke check. Delete the restore branch when done.

### Drills (5 Dec 2026, dev branch, both passed)

| Drill | Steps | Result |
|---|---|---|
| Point-in-time | write marker row → delete it → branch from a timestamp before the delete → check | Marker present; restore + verify in 19 s |
| Snapshot | snapshot → delete marker → restore snapshot into new branch → check | Marker present |

Repeat a drill every 3 months and after changing the backup setup.

## 4. Launch checklist (ops part)

- [ ] Production: `alembic upgrade head` with the owner URL, then the role script, then switch `DATABASE_URL` to `chakraview_app`.
- [ ] Set on the host: `SESSION_SECRET_PEPPER`, `CSRF_SECRET`, `PROXY_SHARED_SECRET` (both web and API), `CLIENT_IP_HEADER` (web), `APP_BASE_URL` (https).
- [ ] Rotate the Upstash token (it was once pasted in chat).
- [ ] Uptime monitor on `/health/live` and `/health/ready`.
- [ ] Schedule the daily snapshot with `NEON_API_KEY`.
- [ ] Schedule the daily clean-up (`app.scripts.purge`) with the owner database URL.
- [ ] Run the smoke check against the live URL.
