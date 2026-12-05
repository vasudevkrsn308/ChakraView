"""Strict server-side validation (AGENTS.md §4): wrong types and unknown fields are rejected."""

from tests.conftest import make_client


async def _csrf(c) -> dict[str, str]:  # type: ignore[no-untyped-def]
    r = await c.get("/api/v1/auth/csrf")
    return {"X-CSRF-Token": r.json()["data"]["token"]}


async def test_number_sent_as_text_is_rejected() -> None:
    async with make_client() as c:
        h = await _csrf(c)
        r = await c.post(
            "/api/v1/urls/analyze", json={"url": 12345}, headers=h
        )  # a number where text is required
        assert r.status_code == 422


async def test_unknown_fields_are_rejected() -> None:
    async with make_client() as c:
        h = await _csrf(c)
        r = await c.post(
            "/api/v1/urls/analyze",
            json={"url": "https://example.com/", "is_admin": True},
            headers=h,
        )
        assert r.status_code == 422


async def test_call_description_rejects_unknown_fields() -> None:
    async with make_client() as c:
        h = await _csrf(c)
        r = await c.post(
            "/api/v1/messages/analyze",
            json={
                "context": "call",
                "call": {"claimed_caller": "bank", "requests": ["otp"], "extra": "x"},
            },
            headers=h,
        )
        assert r.status_code == 422


async def test_login_rejects_non_text_password() -> None:
    async with make_client() as c:
        h = await _csrf(c)
        r = await c.post(
            "/api/v1/auth/login",
            json={"email": "someone@example.com", "password": 1234567890},
            headers=h,
        )
        assert r.status_code == 422
