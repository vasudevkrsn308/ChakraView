"""Test setup.

Tests run against the Neon `test` branch (TEST_DATABASE_URL in the repo-root .env), never dev
or production. Each DB test starts from empty tables. Without TEST_DATABASE_URL, DB tests skip.
"""

import os
import subprocess
import sys
from collections.abc import AsyncIterator
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def _dotenv(path: Path) -> dict[str, str]:
    out: dict[str, str] = {}
    if path.exists():
        for line in path.read_text(encoding="utf-8").splitlines():
            if "=" in line and not line.lstrip().startswith("#"):
                k, v = line.split("=", 1)
                out[k.strip()] = v.strip().strip('"')
    return out


_env = _dotenv(ROOT / ".env")
TEST_DB = os.environ.get("TEST_DATABASE_URL") or _env.get("TEST_DATABASE_URL")
TEST_DB_DIRECT = os.environ.get("TEST_DATABASE_URL_UNPOOLED") or _env.get(
    "TEST_DATABASE_URL_UNPOOLED"
)

os.environ["APP_ENV"] = "test"
os.environ["RATE_LIMIT_BACKEND"] = "memory"
os.environ["REDIS_URL"] = "redis://127.0.0.1:1/0"
os.environ["APP_BASE_URL"] = "http://test"
os.environ["CORS_ORIGINS"] = "[]"
# Tests never call real providers (Google, URLhaus, Resend); adapters have their own mocked tests.
os.environ["SAFE_BROWSING_API_KEY"] = ""
os.environ["URLHAUS_AUTH_KEY"] = ""
os.environ["RESEND_API_KEY"] = ""
os.environ["MAIL_PROVIDER"] = "console"
if TEST_DB:
    os.environ["DATABASE_URL"] = TEST_DB
    os.environ["DATABASE_URL_UNPOOLED"] = TEST_DB_DIRECT or TEST_DB
else:
    os.environ["DATABASE_URL"] = "postgresql+asyncpg://x:y@127.0.0.1:1/none"

import httpx  # noqa: E402
import pytest  # noqa: E402
from sqlalchemy import text  # noqa: E402

from app.core import cache  # noqa: E402
from app.core.db import dispose_engine  # noqa: E402
from app.core.ratelimit import _memory_backend  # noqa: E402
from app.main import create_app  # noqa: E402

CSRF = "test-csrf-token"
TABLES = "learning_progress, saved_reports, scan_records, audit_events, sessions, auth_tokens, user_preferences, users"


def pytest_collection_modifyitems(items: list[pytest.Item]) -> None:
    if not TEST_DB:
        skip = pytest.mark.skip(reason="TEST_DATABASE_URL not configured")
        for item in items:
            if "db" in item.keywords:
                item.add_marker(skip)


@pytest.fixture(scope="session", autouse=True)
def _migrate_test_db() -> None:
    if TEST_DB:
        subprocess.run(
            [sys.executable, "-m", "alembic", "upgrade", "head"],
            cwd=ROOT / "api",
            check=True,
            capture_output=True,
            env=os.environ.copy(),
        )


async def _truncate_as_owner() -> None:
    # The app connects as the restricted role, which (correctly) can't TRUNCATE.
    from sqlalchemy.ext.asyncio import create_async_engine

    from app.core.config import get_settings

    s = get_settings()
    owner = create_async_engine(
        s.async_migration_url, connect_args={"ssl": "require"} if s.database_requires_ssl else {}
    )
    try:
        async with owner.begin() as conn:
            await conn.execute(text(f"TRUNCATE {TABLES} RESTART IDENTITY CASCADE"))
    finally:
        await owner.dispose()


@pytest.fixture(autouse=True)
async def _isolate(request: pytest.FixtureRequest) -> AsyncIterator[None]:
    _memory_backend.reset()
    cache.clear_memory()
    if "db" in request.keywords and TEST_DB:
        await _truncate_as_owner()
    yield
    await dispose_engine()  # each test has its own event loop


def make_client(app: object | None = None) -> httpx.AsyncClient:
    transport = httpx.ASGITransport(app=app or create_app())  # type: ignore[arg-type]
    c = httpx.AsyncClient(
        transport=transport, base_url="http://test", headers={"X-CSRF-Token": CSRF}
    )
    c.cookies.set("cv_csrf", CSRF)
    return c


@pytest.fixture
async def client() -> AsyncIterator[httpx.AsyncClient]:
    async with make_client() as c:
        yield c
