"""Async SQLAlchemy engine/session (DATABASE.md §9).

Created lazily so the app can start (and report "degraded") without a database.
"""

from collections.abc import AsyncIterator
from typing import Any, cast
from uuid import uuid4

from sqlalchemy import CursorResult, Result, text
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase

from app.core.config import get_settings


class Base(DeclarativeBase):
    pass


_engine: AsyncEngine | None = None
_sessionmaker: async_sessionmaker[AsyncSession] | None = None


def get_engine() -> AsyncEngine:
    global _engine, _sessionmaker
    if _engine is None:
        settings = get_settings()
        connect_args: dict[str, object] = {
            # Connect timeout (s). Neon computes wake from scale-to-zero in a few seconds;
            # 5 s failed requests intermittently (TLS handshake timeouts, RUNBOOK.md §2).
            # Matches the readiness check.
            "timeout": 10,
            "command_timeout": 10,  # per-query timeout enforced by the driver (s)
            "ssl": "require" if settings.database_requires_ssl else None,
            # Unique names: safe behind PgBouncer, which supports protocol-level prepared
            # statements but may route a session's statements to different server connections.
            "prepared_statement_name_func": lambda: f"__cv_{uuid4().hex}__",
        }
        if not settings.database_is_pooled:
            # Session settings are rejected by transaction-mode poolers (Neon -pooler hosts).
            connect_args["server_settings"] = {
                "statement_timeout": "5000",
                "idle_in_transaction_session_timeout": "10000",
                "application_name": "chakraview-api",
            }
        _engine = create_async_engine(
            settings.async_database_url,
            pool_size=5,
            max_overflow=5,
            pool_pre_ping=True,
            pool_recycle=300,  # Neon computes can scale to zero; don't hold stale connections
            connect_args=connect_args,
        )
        _sessionmaker = async_sessionmaker(_engine, expire_on_commit=False)
    return _engine


async def get_session() -> AsyncIterator[AsyncSession]:
    get_engine()
    assert _sessionmaker is not None
    async with _sessionmaker() as session:
        yield session


async def ping_db() -> None:
    async with get_engine().connect() as conn:
        await conn.execute(text("SELECT 1"))


async def dispose_engine() -> None:
    global _engine, _sessionmaker
    if _engine is not None:
        await _engine.dispose()
    _engine, _sessionmaker = None, None


def rowcount(result: Result[Any]) -> int:
    """Rows affected by an UPDATE/DELETE (typed helper; execute() returns a CursorResult)."""
    return cast(CursorResult[Any], result).rowcount
