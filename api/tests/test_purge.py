"""Daily retention clean-up (app/scripts/purge.py, DATABASE.md §6) against the Neon test branch."""

import os
from collections.abc import AsyncIterator
from datetime import UTC, datetime, timedelta

import httpx
import pytest
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncEngine, create_async_engine

from app.core.config import get_settings
from app.scripts.purge import purge

pytestmark = pytest.mark.db

PW = "blue-river-mango-42"
SCAM_URL = "http://sbi-kyc-update.example-alerts.top/verify-account"
NOW = datetime.now(UTC)


@pytest.fixture
async def owner() -> AsyncIterator[AsyncEngine]:
    s = get_settings()
    engine = create_async_engine(
        s.async_migration_url, connect_args={"ssl": "require"} if s.database_requires_ssl else {}
    )
    yield engine
    await engine.dispose()


async def q(engine: AsyncEngine, sql: str, **params: object) -> object:
    async with engine.begin() as conn:
        result = await conn.execute(text(sql), params)
        return result.scalar() if result.returns_rows else None


async def seed(client: httpx.AsyncClient, owner: AsyncEngine) -> dict[str, str]:
    """A user with: 3 scans (old, old-but-saved, recent), sessions and tokens, audit rows."""
    r = await client.post(
        "/api/v1/auth/register", json={"email": "asha@example.com", "password": PW}
    )
    assert r.status_code == 201
    ids: list[str] = []
    for _ in range(3):
        a = await client.post("/api/v1/urls/analyze", json={"url": SCAM_URL})
        assert a.status_code == 200
        ids.append(str(a.json()["data"]["id"]))
    old, old_saved, recent = ids
    assert (await client.post("/api/v1/reports", json={"scan_id": old_saved})).status_code == 201

    day = timedelta(days=1)
    await q(owner, "UPDATE scan_records SET created_at = :t WHERE id IN (:a, :b)",
            t=NOW - 200 * day, a=old, b=old_saved)  # fmt: skip
    user_id = str(await q(owner, "SELECT id FROM users LIMIT 1"))
    async with owner.begin() as conn:
        # One expired session next to the live one created by registering.
        await conn.execute(text(
            "INSERT INTO sessions (id, user_id, token_hash, idle_expires_at, absolute_expires_at) "
            "VALUES (gen_random_uuid(), :u, :h, :t, :t)"), {"u": user_id, "h": os.urandom(32), "t": NOW - day})  # fmt: skip
        for exp, used in ((NOW - 2 * day, None), (NOW + day, NOW - 2 * day), (NOW + day, None)):
            await conn.execute(text(
                "INSERT INTO auth_tokens (id, user_id, purpose, token_hash, expires_at, used_at) "
                "VALUES (gen_random_uuid(), :u, 'reset_password', :h, :e, :used)"),
                {"u": user_id, "h": os.urandom(32), "e": exp, "used": used})  # fmt: skip
        for age, ip in (
            (400, "198.51.100.0/24"),
            (120, "198.51.100.0/24"),
            (10, "198.51.100.0/24"),
        ):
            await conn.execute(text(
                "INSERT INTO audit_events (event, ip_prefix, created_at) VALUES ('test.event', CAST(:ip AS inet), :t)"),
                {"ip": ip, "t": NOW - age * day})  # fmt: skip
    return {"old": old, "old_saved": old_saved, "recent": recent}


async def test_purge_removes_only_what_retention_allows(
    client: httpx.AsyncClient, owner: AsyncEngine
) -> None:
    scans = await seed(client, owner)
    audit_before = int(str(await q(owner, "SELECT count(*) FROM audit_events")))

    async with owner.begin() as conn:
        dry = await purge(conn, NOW, dry_run=True)
    assert dry == {
        "sessions_expired": 1,
        "auth_tokens_old": 2,
        "scan_records_old": 1,
        "audit_ip_blanked": 2,
        "audit_events_old": 1,
    }
    # Dry run changed nothing.
    assert await q(owner, "SELECT count(*) FROM scan_records") == 3

    async with owner.begin() as conn:
        done = await purge(conn, NOW)
    assert done == dry

    # History: the old unsaved entry is gone; the saved one and the recent one stay.
    left = {str(r) for r in (await _all(owner, "SELECT id FROM scan_records"))}
    assert left == {scans["old_saved"], scans["recent"]}
    assert await q(owner, "SELECT count(*) FROM saved_reports") == 1
    # The live session from registering survives, so the user is still signed in.
    assert await q(owner, "SELECT count(*) FROM sessions") == 1
    assert (await client.get("/api/v1/auth/me")).json()["data"]["email"] == "asha@example.com"
    # Only the still-valid, unused token remains.
    # (Sign-up also issues an email-verification token, which is still valid.)
    assert await q(owner, "SELECT count(*) FROM auth_tokens WHERE purpose <> 'verify_email'") == 1
    # Audit: the year-old row is deleted; 90+ days keep the row but lose the IP.
    assert await q(owner, "SELECT count(*) FROM audit_events") == audit_before - 1
    assert await q(owner, "SELECT count(*) FROM audit_events WHERE created_at < :t AND ip_prefix IS NOT NULL",
                   t=NOW - timedelta(days=90)) == 0  # fmt: skip
    assert (
        await q(
            owner,
            "SELECT count(*) FROM audit_events WHERE event = 'test.event' AND ip_prefix IS NOT NULL",
        )
        == 1
    )

    # Running again changes nothing.
    async with owner.begin() as conn:
        again = await purge(conn, NOW)
    assert set(again.values()) == {0}


async def _all(engine: AsyncEngine, sql: str) -> list[object]:
    async with engine.begin() as conn:
        return list((await conn.execute(text(sql))).scalars())
