import httpx
import pytest
from fastapi import APIRouter
from pydantic import BaseModel

from app.core.errors import AppError
from app.main import create_app
from tests.conftest import make_client


async def test_live_has_envelope_and_request_id(client: httpx.AsyncClient) -> None:
    r = await client.get("/api/v1/health/live")
    assert r.status_code == 200
    body = r.json()
    assert body["data"] == {"status": "ok"}
    assert body["meta"]["request_id"] == r.headers["x-request-id"]


async def test_ready_reports_degraded_when_db_is_down(
    client: httpx.AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    from app.modules.health import router as health

    async def down() -> None:
        raise ConnectionError("db down")

    monkeypatch.setattr(health, "ping_db", down)
    r = await client.get("/api/v1/health/ready")
    assert r.status_code == 503
    data = r.json()["data"]
    assert data["status"] == "degraded"
    # Tests use the in-memory limiter, so Redis is reported as not used rather than failing.
    assert data["checks"] == {"database": "error", "redis": "not_used"}
    # Presence only, never secret values.
    assert set(data["providers_configured"]) >= {"anthropic", "google_safe_browsing", "urlhaus"}
    assert all(isinstance(v, bool) for v in data["providers_configured"].values())


async def test_unknown_route_uses_error_envelope(client: httpx.AsyncClient) -> None:
    r = await client.get("/api/v1/nope")
    assert r.status_code == 404
    err = r.json()["error"]
    assert err["code"] == "NOT_FOUND"
    assert err["request_id"] == r.headers["x-request-id"]


async def test_safe_incoming_request_id_is_kept_and_unsafe_is_replaced(
    client: httpx.AsyncClient,
) -> None:
    r = await client.get("/api/v1/health/live", headers={"X-Request-ID": "abc12345-test"})
    assert r.headers["x-request-id"] == "abc12345-test"
    r = await client.get("/api/v1/health/live", headers={"X-Request-ID": "<script>bad</script>"})
    assert r.headers["x-request-id"] != "<script>bad</script>"


def _app_with_test_routes():  # type: ignore[no-untyped-def]
    app = create_app()
    router = APIRouter(prefix="/api/v1/_test")

    class In(BaseModel):
        url: str

    @router.post("/echo")
    async def echo(body: In) -> dict[str, str]:
        return {"ok": "yes"}

    @router.get("/boom")
    async def boom() -> None:
        raise RuntimeError("secret internal detail")

    @router.get("/conflict")
    async def conflict() -> None:
        raise AppError("CONFLICT", 409)

    app.include_router(router)
    return app


async def test_validation_errors_list_fields_without_echoing_values() -> None:
    async with make_client(_app_with_test_routes()) as c:
        r = await c.post("/api/v1/_test/echo", json={"url": 12345678})
    assert r.status_code == 422
    err = r.json()["error"]
    assert err["code"] == "VALIDATION_ERROR"
    assert err["fields"] == [{"field": "url", "issue": "string_type"}]
    assert "12345678" not in r.text


async def test_unhandled_errors_do_not_leak_details() -> None:
    transport = httpx.ASGITransport(app=_app_with_test_routes(), raise_app_exceptions=False)
    async with httpx.AsyncClient(transport=transport, base_url="http://t") as c:
        r = await c.get("/api/v1/_test/boom")
    assert r.status_code == 500
    assert r.json()["error"]["code"] == "INTERNAL"
    assert "secret internal detail" not in r.text
    assert "Traceback" not in r.text


async def test_app_error_maps_to_envelope() -> None:
    async with make_client(_app_with_test_routes()) as c:
        r = await c.get("/api/v1/_test/conflict")
    assert r.status_code == 409
    assert r.json()["error"]["code"] == "CONFLICT"


async def test_oversized_body_rejected_with_413() -> None:
    async with make_client(_app_with_test_routes()) as c:
        r = await c.post("/api/v1/_test/echo", json={"url": "x" * 70_000})
    assert r.status_code == 413
    assert r.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"


def test_hosted_postgres_url_is_converted_for_asyncpg() -> None:
    from app.core.config import Settings

    s = Settings(
        database_url="postgresql://u:p@ep-x-pooler.ap-southeast-1.aws.neon.tech/neondb"
        "?sslmode=require&channel_binding=require",
    )
    assert s.async_database_url == (
        "postgresql+asyncpg://u:p@ep-x-pooler.ap-southeast-1.aws.neon.tech/neondb"
    )
    assert s.database_requires_ssl
    local = Settings(database_url="postgresql+asyncpg://a:b@localhost:5432/db")
    assert local.async_database_url == "postgresql+asyncpg://a:b@localhost:5432/db"
    assert not local.database_requires_ssl


@pytest.mark.db
async def test_ready_ok_with_real_test_database(client: httpx.AsyncClient) -> None:
    r = await client.get("/api/v1/health/ready")
    assert r.status_code == 200
    assert r.json()["data"]["checks"] == {"database": "ok", "redis": "not_used"}
