"""Forgot/reset password: no account discovery, single-use expiring links, sign-out everywhere."""

import json
import re
from typing import Any

import httpx
import pytest
from sqlalchemy import text

from app.core.db import get_engine
from tests.conftest import make_client

PW = "blue-river-mango-42"
NEW_PW = "silver-moon-tea-88"


@pytest.fixture
def outbox(monkeypatch: pytest.MonkeyPatch) -> list[dict[str, Any]]:
    sent: list[dict[str, Any]] = []

    async def fake_send(**kwargs: Any) -> None:
        sent.append(kwargs)

    monkeypatch.setattr("app.modules.auth.router.send_email", fake_send)
    return sent


def resets(outbox: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Reset emails only (sign-up also sends a confirm-your-email message)."""
    return [m for m in outbox if "/reset-password#token=" in m["text"]]


def token_from(mail: dict[str, Any]) -> str:
    m = re.search(r"/reset-password#token=([A-Za-z0-9_-]+)", mail["text"])
    assert m, mail["text"]
    return m.group(1)


async def register(c: httpx.AsyncClient, email: str = "asha@example.com") -> None:
    assert (
        await c.post("/api/v1/auth/register", json={"email": email, "password": PW})
    ).status_code == 201


@pytest.mark.db
async def test_unknown_and_known_emails_get_identical_answers(
    client: httpx.AsyncClient, outbox: list[dict[str, Any]]
) -> None:
    await register(client)
    unknown = await client.post(
        "/api/v1/auth/password/forgot", json={"email": "nobody@example.com"}
    )
    known = await client.post("/api/v1/auth/password/forgot", json={"email": "ASHA@example.com"})
    assert unknown.status_code == known.status_code == 202
    assert unknown.json()["data"] == known.json()["data"]
    sent = resets(outbox)
    assert len(sent) == 1 and sent[0]["to"] == "asha@example.com"
    assert "expires in 30 minutes" in sent[0]["text"]
    # Token in the fragment: never sent to servers, so never in access logs.
    assert "http://test/reset-password#token=" in sent[0]["text"]
    assert "?token=" not in sent[0]["text"]


@pytest.mark.db
async def test_full_reset_signs_out_everywhere_and_link_is_single_use(
    client: httpx.AsyncClient, outbox: list[dict[str, Any]]
) -> None:
    await register(client)  # this client is now signed in
    async with make_client() as anon:
        await anon.post("/api/v1/auth/password/forgot", json={"email": "asha@example.com"})
        token = token_from(resets(outbox)[-1])
        # Stored only as a hash.
        # Compared as raw bytes: a random hash can contain 0x00, which Postgres can't decode
        # as text (that made the old convert_from() check fail about 1 run in 8).
        async with get_engine().connect() as conn:
            hashes = [
                bytes(r[0]) for r in await conn.execute(text("select token_hash from auth_tokens"))
            ]
        assert hashes, "a reset token should have been stored"
        assert all(token.encode() not in h for h in hashes)

        weak = await anon.post(
            "/api/v1/auth/password/reset", json={"token": token, "new_password": "short"}
        )
        assert (
            weak.status_code == 422 and weak.json()["error"]["fields"][0]["field"] == "new_password"
        )

        ok = await anon.post(
            "/api/v1/auth/password/reset", json={"token": token, "new_password": NEW_PW}
        )
        assert ok.status_code == 204
        again = await anon.post(
            "/api/v1/auth/password/reset",
            json={"token": token, "new_password": "another-good-one-77"},
        )
        assert again.status_code == 422 and "already used" in again.json()["error"]["message"]

    # The signed-in device was signed out by the reset.
    assert (await client.get("/api/v1/auth/me")).json()["data"] is None
    async with make_client() as c:
        old = await c.post("/api/v1/auth/login", json={"email": "asha@example.com", "password": PW})
        new = await c.post(
            "/api/v1/auth/login", json={"email": "asha@example.com", "password": NEW_PW}
        )
    assert old.status_code == 401 and new.status_code == 200


@pytest.mark.db
async def test_only_newest_link_works_and_expired_links_fail(
    client: httpx.AsyncClient, outbox: list[dict[str, Any]]
) -> None:
    await register(client)
    await client.post("/api/v1/auth/password/forgot", json={"email": "asha@example.com"})
    first = token_from(resets(outbox)[-1])
    await client.post("/api/v1/auth/password/forgot", json={"email": "asha@example.com"})
    second = token_from(resets(outbox)[-1])
    r = await client.post(
        "/api/v1/auth/password/reset", json={"token": first, "new_password": NEW_PW}
    )
    assert r.status_code == 422

    async with get_engine().begin() as conn:
        await conn.execute(
            text(
                "update auth_tokens set expires_at = now() - interval '1 minute' where used_at is null"
            )
        )
    r = await client.post(
        "/api/v1/auth/password/reset", json={"token": second, "new_password": NEW_PW}
    )
    assert r.status_code == 422 and "expired" in r.json()["error"]["message"]

    r = await client.post(
        "/api/v1/auth/password/reset", json={"token": "x" * 43, "new_password": NEW_PW}
    )
    assert r.status_code == 422 and "isn't valid" in r.json()["error"]["message"]


@pytest.mark.db
async def test_forgot_is_rate_limited_per_email(
    client: httpx.AsyncClient, outbox: list[dict[str, Any]]
) -> None:
    await register(client)
    for _ in range(3):
        assert (
            await client.post("/api/v1/auth/password/forgot", json={"email": "asha@example.com"})
        ).status_code == 202
    r = await client.post("/api/v1/auth/password/forgot", json={"email": "asha@example.com"})
    assert r.status_code == 429


async def test_resend_request_shape(monkeypatch: pytest.MonkeyPatch) -> None:
    from pydantic import SecretStr

    from app.core.config import get_settings
    from app.providers import mail

    seen: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        seen.append(request)
        return httpx.Response(200, json={"id": "abc"})

    real_client = httpx.AsyncClient
    monkeypatch.setattr(
        mail.httpx,
        "AsyncClient",
        lambda **kw: real_client(transport=httpx.MockTransport(handler), **kw),
    )
    settings = get_settings()
    monkeypatch.setattr(settings, "mail_provider", "resend")
    monkeypatch.setattr(settings, "resend_api_key", SecretStr("re_test_key"))

    await mail.send_email(
        to="asha@example.com",
        subject="Hi",
        text="Body",
        html="<p>Body</p>",
        idempotency_key="reset-1",
    )
    req = seen[0]
    assert str(req.url) == "https://api.resend.com/emails"
    assert req.headers["authorization"] == "Bearer re_test_key"
    assert req.headers["idempotency-key"] == "reset-1"
    body = json.loads(req.content)
    assert body["to"] == ["asha@example.com"] and body["subject"] == "Hi" and body["from"]


def test_production_requires_resend() -> None:
    from pydantic import ValidationError

    from app.core.config import Settings

    with pytest.raises(ValidationError):
        Settings(app_env="production", session_secret_pepper="x" * 40, csrf_secret="y" * 40)  # type: ignore[arg-type]
