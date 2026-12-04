"""The app's database role is least-privilege (SECURITY_REVIEW.md): it can use its tables but
cannot change the schema, wipe tables, edit the audit log or read Neon's own auth schema."""

import pytest
from sqlalchemy import text
from sqlalchemy.exc import DBAPIError

from app.core.db import get_engine

pytestmark = pytest.mark.db


async def _fails(sql: str) -> bool:
    try:
        async with get_engine().begin() as conn:
            await conn.execute(text(sql))
    except DBAPIError as exc:
        return "permission denied" in str(exc).lower() or "must be owner" in str(exc).lower()
    return False


async def test_app_role_is_not_the_owner() -> None:
    async with get_engine().connect() as conn:
        role = (await conn.execute(text("select current_user"))).scalar()
        owner = (
            await conn.execute(text("select tableowner from pg_tables where tablename = 'users'"))
        ).scalar()
    assert role == "chakraview_app"
    assert owner != role


@pytest.mark.parametrize(
    "sql",
    [
        "DROP TABLE saved_reports",
        "ALTER TABLE users ADD COLUMN x int",
        "TRUNCATE users CASCADE",
        "CREATE TABLE evil (id int)",
        "UPDATE audit_events SET event = 'tampered'",
        "DELETE FROM audit_events",
        "CREATE ROLE sneaky LOGIN PASSWORD 'x'",
        "SELECT * FROM neon_auth.user LIMIT 1",
    ],
)
async def test_dangerous_statements_are_refused(sql: str) -> None:
    assert await _fails(sql), sql


async def test_normal_app_work_is_allowed() -> None:
    async with get_engine().begin() as conn:
        await conn.execute(
            text("INSERT INTO audit_events (event, meta) VALUES ('test.privileges', '{}'::jsonb)")
        )
        n = (
            await conn.execute(
                text("SELECT count(*) FROM audit_events WHERE event = 'test.privileges'")
            )
        ).scalar()
        await conn.execute(text("SELECT count(*) FROM users"))
    assert n == 1
