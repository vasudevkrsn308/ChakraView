"""Daily data clean-up (DATABASE.md §6 retention, RUNBOOK.md §3).

Runs with the OWNER connection (the one migrations use): the app's own role is deliberately not
allowed to change or delete security-log rows.

  python -m app.scripts.purge            # apply
  python -m app.scripts.purge --dry-run  # count only, change nothing

What it does, all in one transaction:
  - sessions:      delete once idle or absolute expiry has passed
  - auth_tokens:   delete 24 h after they expired or were used
  - scan_records:  delete history entries older than 180 days, EXCEPT ones the user saved as a
                   report (a saved report lives until the user deletes it)
  - audit_events:  blank the shortened IP address after 90 days; delete rows after 1 year
Idempotent: running it twice in a row changes nothing the second time.
"""

import argparse
import asyncio
from datetime import UTC, datetime, timedelta

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncConnection, create_async_engine

from app.core.config import get_settings

SCAN_DAYS = 180
AUDIT_IP_DAYS = 90
AUDIT_DAYS = 365
TOKEN_GRACE = timedelta(hours=24)

# (name, statement, the same rows counted) - written out in full; nothing is built from strings.
STEPS: list[tuple[str, str, str]] = [
    (
        "sessions_expired",
        "DELETE FROM sessions WHERE idle_expires_at < :now OR absolute_expires_at < :now",
        "SELECT count(*) FROM sessions WHERE idle_expires_at < :now OR absolute_expires_at < :now",
    ),
    (
        "auth_tokens_old",
        "DELETE FROM auth_tokens WHERE expires_at < :token_cut "
        "OR (used_at IS NOT NULL AND used_at < :token_cut)",
        "SELECT count(*) FROM auth_tokens WHERE expires_at < :token_cut "
        "OR (used_at IS NOT NULL AND used_at < :token_cut)",
    ),
    (
        "scan_records_old",
        "DELETE FROM scan_records s WHERE s.created_at < :scan_cut "
        "AND NOT EXISTS (SELECT 1 FROM saved_reports r WHERE r.scan_record_id = s.id)",
        "SELECT count(*) FROM scan_records s WHERE s.created_at < :scan_cut "
        "AND NOT EXISTS (SELECT 1 FROM saved_reports r WHERE r.scan_record_id = s.id)",
    ),
    (
        "audit_ip_blanked",
        "UPDATE audit_events SET ip_prefix = NULL "
        "WHERE ip_prefix IS NOT NULL AND created_at < :audit_ip_cut",
        "SELECT count(*) FROM audit_events "
        "WHERE ip_prefix IS NOT NULL AND created_at < :audit_ip_cut",
    ),
    (
        "audit_events_old",
        "DELETE FROM audit_events WHERE created_at < :audit_cut",
        "SELECT count(*) FROM audit_events WHERE created_at < :audit_cut",
    ),
]


def cutoffs(now: datetime) -> dict[str, datetime]:
    return {
        "now": now,
        "token_cut": now - TOKEN_GRACE,
        "scan_cut": now - timedelta(days=SCAN_DAYS),
        "audit_ip_cut": now - timedelta(days=AUDIT_IP_DAYS),
        "audit_cut": now - timedelta(days=AUDIT_DAYS),
    }


async def purge(conn: AsyncConnection, now: datetime, *, dry_run: bool = False) -> dict[str, int]:
    """Apply (or, with dry_run, only count) every retention step. Caller owns the transaction."""
    params = cutoffs(now)
    counts: dict[str, int] = {}
    for name, apply_sql, count_sql in STEPS:
        if dry_run:
            counts[name] = int((await conn.execute(text(count_sql), params)).scalar_one())
        else:
            counts[name] = (await conn.execute(text(apply_sql), params)).rowcount
    return counts


async def run(dry_run: bool) -> dict[str, int]:
    s = get_settings()
    engine = create_async_engine(
        s.async_migration_url,
        connect_args={"ssl": "require"} if s.database_requires_ssl else {},
    )
    try:
        async with engine.begin() as conn:
            return await purge(conn, datetime.now(UTC), dry_run=dry_run)
    finally:
        await engine.dispose()


def main() -> None:
    ap = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    ap.add_argument(
        "--dry-run", action="store_true", help="count what would change; change nothing"
    )
    args = ap.parse_args()
    counts = asyncio.run(run(args.dry_run))
    verb = "would change" if args.dry_run else "changed"
    for name, n in counts.items():
        print(f"{name:20s} {verb} {n}")


if __name__ == "__main__":
    main()
