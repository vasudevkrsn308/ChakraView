# ChakraView — Database Design

> Status: **v0.1 — approved by owner 2026-12-04** · PostgreSQL 16+, SQLAlchemy 2 (async), Alembic.

---

## 1. Principles
- Store **metadata about checks, not the content checked.** Raw messages, URLs' query strings, screenshots and passwords are never persisted by default.
- Every user-owned row has `owner_id` and is only reachable through repo methods that filter by it.
- Primary keys: `uuid` (UUIDv7, generated app-side) except small lookup tables.
- Timestamps: `timestamptz`, UTC, `created_at default now()`.
- Enums as Postgres `text` + `CHECK` constraints (easier migrations than native enums).
- Soft-delete only where legally needed (none in MVP); account deletion hard-deletes owned rows via `ON DELETE CASCADE`.

## 2. ER diagram

```mermaid
erDiagram
  users ||--o{ sessions : has
  users ||--o{ auth_tokens : has
  users ||--o{ scan_records : owns
  users ||--o{ saved_reports : owns
  scan_records ||--o| saved_reports : "saved as"
  users ||--o{ incidents : owns
  incidents ||--o{ incident_events : timeline
  users ||--o{ recommendations : receives
  users ||--o{ notifications : receives
  users ||--o{ learning_progress : tracks
  users ||--|| user_preferences : has
  users ||--o{ checklist_answers : answers
  users ||--o{ audit_events : "actor (nullable)"
  scam_alerts }o--|| users : "authored by (moderator)"
  official_channels
  ai_usage }o--o| users : "attributed to"
  provider_status
```

## 3. Tables

### users
| Column | Type | Constraints |
|---|---|---|
| id | uuid | PK |
| email | citext | UNIQUE, NOT NULL, ≤ 254 |
| email_verified_at | timestamptz | null |
| password_hash | text | NOT NULL (Argon2id PHC string) |
| role | text | NOT NULL default 'user', CHECK in ('user','moderator','admin') |
| status | text | NOT NULL default 'active', CHECK in ('active','locked','pending_deletion') |
| mfa_totp_secret_enc | bytea | null (P1; encrypted with app key) |
| failed_login_count | int | default 0 |
| locked_until | timestamptz | null |
| created_at / updated_at | timestamptz | |

No name, phone, address, DOB. (Display name, if ever needed, goes in preferences.)

### sessions
| id uuid PK · user_id uuid FK→users ON DELETE CASCADE · token_hash bytea UNIQUE (SHA-256) · created_at · last_seen_at · idle_expires_at · absolute_expires_at · ua_label text ≤ 120 (e.g. "Chrome on Android") · ip_prefix inet null (/24 or /48, for "recent sessions" display only) |
Index: `(user_id)`, `(absolute_expires_at)` for cleanup job.

### auth_tokens  (email verification, password reset)
`id uuid PK · user_id FK CASCADE · purpose text CHECK in ('verify_email','reset_password') · token_hash bytea UNIQUE · expires_at · used_at null · created_at`
Index `(user_id, purpose)`.

### user_preferences
`user_id uuid PK FK CASCADE · theme text CHECK in ('system','light','dark') · senior_mode bool · language text default 'en' · display_name varchar(60) null (migration 0004, shown only to the owner) · avatar varchar(24) null (migration 0005: id of a built-in avatar bot-1…bot-12, no uploads) · notify_in_app bool default true · notify_email_security bool default true · updated_at`

### scan_records  (metadata of every analysis by a signed-in user)
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| owner_id | uuid FK→users CASCADE | NOT NULL |
| input_kind | text | CHECK in ('url','message','qr','call') (screenshot dropped in migration 0003, 2026-12-05) |
| context | text | e.g. 'payment','job','sms' |
| classification | text | CHECK in ('critical','high','medium','low','no_known_threat','unable_to_verify') |
| confidence | text | CHECK in ('low','medium','high') |
| subject_label | text ≤ 120 | **Non-sensitive** label: registrable domain for URLs (e.g. `example-kyc.top`), or "SMS · job offer" for messages. Never message text. |
| input_fingerprint | bytea | HMAC-SHA256(server key, normalised input), for de-dup/cache only; not reversible |
| indicator_codes | text[] | e.g. `{OTP_REQUEST, URGENCY}` |
| provider_summary | jsonb | `[{name,status,checked_at}]`, no raw provider payloads |
| engine_version / prompt_version | text | |
| created_at | timestamptz | |
Index `(owner_id, created_at desc)` (history list), `(owner_id, classification)` (dashboard distribution).
Anonymous scans: **not stored** (only aggregated counters in Redis for ops).

### saved_reports  (full assessment JSON, only when user clicks Save)
`id uuid PK · owner_id FK CASCADE · scan_record_id uuid FK→scan_records CASCADE UNIQUE · assessment jsonb NOT NULL (validated Assessment; contains extracted indicators/evidence, which may quote short snippets ≤ 200 chars of the input. User is told this before saving) · title text ≤ 120 · created_at`
Index `(owner_id, created_at desc)`.

### incidents
> **Not built.** Planned in the original spec; no code exists. Build only after the owner asks.

`id uuid PK · owner_id FK CASCADE · scenario text CHECK in ('upi_fraud','account_takeover','lost_device','otp_shared','identity_misuse','phishing_clicked','other') · status text CHECK in ('open','in_progress','resolved') · title text ≤ 120 · answers jsonb (template question answers, e.g. {"money_debited": true}; free text ≤ 1000 chars) · completed_steps text[] · created_at · updated_at`
Index `(owner_id, updated_at desc)`.

### incident_events
> **Not built.** Planned in the original spec; no code exists. Build only after the owner asks.

`id uuid PK · incident_id FK CASCADE · kind text CHECK in ('created','step_completed','status_changed','note') · note text ≤ 1000 null · created_at`
Index `(incident_id, created_at)`.
Sensitive evidence files are **not** stored in MVP (user keeps their own; checklist tells them what to keep).

### recommendations
> **Not built.** Planned in the original spec; no code exists. Build only after the owner asks.

`id uuid PK · owner_id FK CASCADE · code text (e.g. 'ENABLE_MFA_EMAIL') · category text CHECK in ('passwords','mfa','recovery','device','scam_awareness','privacy') · status text CHECK in ('open','done','dismissed') · source text CHECK in ('onboarding','checklist','scan') · completed_at null · created_at`
UNIQUE `(owner_id, code)`. Explanation text lives in content files keyed by `code`.

### checklist_answers  (device/account guided checks → risk score inputs)
> **Not built.** Planned in the original spec; no code exists. Build only after the owner asks.

`owner_id FK CASCADE · checklist text · item_code text · answer text CHECK in ('yes','no','unsure','na') · verification text CHECK in ('user_confirmed','auto_detected') · answered_at` — PK `(owner_id, checklist, item_code)`.

### notifications
> **Not built.** Planned in the original spec; no code exists. Build only after the owner asks.

`id uuid PK · recipient_id FK CASCADE · type text · template_code text · params jsonb (no sensitive values) · read_at null · created_at`
Index `(recipient_id, read_at, created_at desc)`.

### learning_progress
`owner_id FK CASCADE · lesson_id text · status text CHECK in ('started','completed') · quiz_score smallint null CHECK 0–100 · updated_at` — PK `(owner_id, lesson_id)`. Lessons themselves are versioned content files, not DB rows.

### scam_alerts  (verified public warnings; moderator-curated)
> **Not built (2026-12-05, owner decision):** `/alerts` links to official sources instead; no table.

`id uuid PK · title text ≤ 160 · category text · summary text ≤ 1200 · precautions text[] · source_name text NOT NULL · source_url text NOT NULL (https only) · published_at date NOT NULL (source's date) · status text CHECK in ('draft','published','archived') · author_id FK→users SET NULL · created_at · updated_at`
Index `(status, published_at desc)`.

### official_channels  (only allow-list the AI may cite)
> **Removed 2026-12-05 (owner decision): ChakraView has no AI and no screenshot reading.** Kept for history only; do not build.

`code text PK (e.g. 'IN_CYBERCRIME_HELPLINE') · name · value (e.g. '1930' / URL) · kind CHECK in ('phone','url','email') · scope text · verified_on date NOT NULL · verified_by uuid FK SET NULL`

### audit_events
`id bigint identity PK · actor_id uuid FK→users SET NULL · event text (e.g. 'auth.login.success','auth.login.failure','session.revoked','admin.user.status_changed','alert.published') · target_type text null · target_id text null · ip_prefix inet null · ua_label text null · meta jsonb (allow-listed keys only) · created_at`
Index `(actor_id, created_at desc)`, `(event, created_at desc)`. Append-only: app DB role has INSERT/SELECT only on this table.

### ai_usage
> **Removed 2026-12-05 (owner decision): ChakraView has no AI and no screenshot reading.** Kept for history only; do not build.

`id bigint identity PK · user_id FK SET NULL null · anon_key bytea null (HMAC of IP prefix, rotating daily key) · task text · model text · input_tokens int · output_tokens int · cost_usd numeric(10,6) · status text CHECK in ('ok','schema_error','timeout','error','quota_blocked') · created_at`
Index `(created_at)`, `(user_id, created_at)`.

### provider_status
> **Not built.** Planned in the original spec; no code exists. Build only after the owner asks.

`provider text PK · last_ok_at · last_error_at · last_error_code text · consecutive_failures int · updated_at` (ops dashboard; no request content).

## 4. Ownership & authorization rules
- Repos expose only `get_for_owner(owner_id, id)` / `list_for_owner(owner_id, …)` for user-owned tables. A not-owned id returns **404** (not 403) to avoid existence leaks.
- Moderators: write `scam_alerts`; no read on user-owned tables.
- Admin: `users.status/role`, `provider_status`, `audit_events` read. **No** repo method gives admins user content tables (`saved_reports`, `incidents`, `scan_records` beyond aggregate counts).

## 5. Sensitive data handling
| Data | Handling |
|---|---|
| Passwords | Argon2id hash only |
| Session/reset tokens | SHA-256 hash only |
| Submitted messages, screenshots | Never stored; in memory during request |
| Submitted URLs | Only registrable domain in `subject_label`; full URL only inside a user-saved report |
| IP addresses | Only truncated prefix, in sessions (display) and audit (security), 90-day retention |
| TOTP secret (P1) | AES-GCM encrypted with key from secret manager |

## 6. Retention
> **Implemented 2026-12-05:** `python -m app.scripts.purge` (owner connection, one transaction, idempotent; `--dry-run` counts only). Expired sessions; auth tokens 24 h after expiry/use; scan_records > 180 d **unless saved as a report** (saved reports live until the user deletes them); audit IP prefix nulled > 90 d, rows deleted > 1 year. Must be scheduled daily at launch (RUNBOOK.md §3). Tested in `tests/test_purge.py`.

| Table | Retention |
|---|---|
| sessions | deleted at expiry (+ daily cleanup) |
| auth_tokens | deleted 24 h after expiry/use |
| scan_records | 180 days, or until user deletes/account deletion **[A]** |
| saved_reports, incidents | until user deletes or account deletion |
| notifications | 90 days |
| audit_events | 1 year (security need), IP prefix nulled after 90 days |
| ai_usage | 13 months (cost reporting) |
Account deletion: immediate hard delete of user + cascades; audit rows keep `actor_id = NULL`.

## 7. Migrations & seed
- Alembic, one revision per change, reviewed; `alembic upgrade head` in release step; downgrade scripts for non-destructive changes; destructive changes use expand → migrate → contract across releases.
- Seed (dev/demo only, `python -m app.scripts.seed --demo`): demo user(s) with credentials written to `api/.env.demo` (git-ignored), `official_channels` (with real verified_on dates), 2–3 scam alerts **only if** sourced from real published advisories with links; otherwise none.

## 8. Backups & recovery
Managed Postgres with daily full snapshot + WAL/PITR (7–14 days); RPO ≤ 15 min, RTO ≤ 4 h **[targets for approval]**; snapshots encrypted, separate account/project from app runtime credentials; monthly restore drill into a scratch instance with a checklist recorded in TASKS.md.

## 9. Connection & performance
asyncpg pool (size 10, overflow 10 per api instance), statement timeout 5 s for app role, `idle_in_transaction_session_timeout` 10 s. Indexes listed above match the only planned list queries (history, dashboard, incidents, alerts, notifications); add others only with a measured query.
