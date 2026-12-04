import os

os.environ.setdefault("APP_ENV", "test")
os.environ.setdefault("RATE_LIMIT_BACKEND", "memory")
# Point at unroutable stores so readiness tests are deterministic without real services.
os.environ.setdefault("DATABASE_URL", "postgresql+asyncpg://x:y@127.0.0.1:1/none")
os.environ.setdefault("REDIS_URL", "redis://127.0.0.1:1/0")

from collections.abc import AsyncIterator

import httpx
import pytest

from app.core.ratelimit import _memory_backend
from app.main import create_app


@pytest.fixture(autouse=True)
def _reset_limits() -> None:
    _memory_backend.reset()


@pytest.fixture
async def client() -> AsyncIterator[httpx.AsyncClient]:
    app = create_app()
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as c:
        yield c
