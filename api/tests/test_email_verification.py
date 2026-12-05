"""Email verification: sent on sign-up, single-use expiring link, works on another device."""

import re
from typing import Any

import httpx
import pytest

from tests.conftest import make_client

PW = "blue-river-mango-42"


@pytest.fixture
def outbox(monkeypatch: pytest.MonkeyPatch) -> list[dict[str, Any]]:
    sent: list[dict[str, Any]] = []

    async def fake_send(**kwargs: Any) -> None:
        sent.append(kwargs)

    monkeypatch.setattr("app.modules.auth.router.send_email", fake_send)
    return sent


def verify_token(outbox: list[dict[str, Any]]) -> str:
    mails = [m for m in outbox if "/verify-email#token=" in m["text"]]
    assert mails, outbox
    m = re.search(r"/verify-email#token=([A-Za-z0-9_-]+)", mails[-1]["text"])
    assert m
    return m.group(1)


@pytest.mark.db
async def test_signup_sends_link_and_confirming_marks_verified(
    client: httpx.AsyncClient, outbox: list[dict[str, Any]]
) -> None:
    r = await client.post(
        "/api/v1/auth/register", json={"email": "ravi@example.com", "password": PW}
    )
    assert r.status_code == 201 and r.json()["data"]["email_verified"] is False
    token = verify_token(outbox)
    assert "?token=" not in outbox[-1]["text"]  # fragment only: never in server logs

    # Opened on another device, without being signed in.
    async with make_client() as other:
        done = await other.post("/api/v1/auth/verify/confirm", json={"token": token})
        assert done.status_code == 200 and done.json()["data"]["email_verified"] is True
        again = await other.post("/api/v1/auth/verify/confirm", json={"token": token})
        assert again.status_code == 422  # single use

    me = await client.get("/api/v1/auth/me")
    assert me.json()["data"]["email_verified"] is True
    resend = await client.post("/api/v1/auth/verify/send")
    assert resend.json()["data"]["message"] == "Your email is already confirmed."


@pytest.mark.db
async def test_resend_retires_the_old_link(
    client: httpx.AsyncClient, outbox: list[dict[str, Any]]
) -> None:
    await client.post("/api/v1/auth/register", json={"email": "meera@example.com", "password": PW})
    first = verify_token(outbox)
    assert (await client.post("/api/v1/auth/verify/send")).status_code == 202
    second = verify_token(outbox)
    assert first != second
    assert (
        await client.post("/api/v1/auth/verify/confirm", json={"token": first})
    ).status_code == 422
    assert (
        await client.post("/api/v1/auth/verify/confirm", json={"token": second})
    ).status_code == 200


async def test_send_requires_sign_in() -> None:
    async with make_client() as anon:
        assert (await anon.post("/api/v1/auth/verify/send")).status_code == 401


async def test_bad_token_is_rejected() -> None:
    async with make_client() as anon:
        r = await anon.post("/api/v1/auth/verify/confirm", json={"token": "x" * 40})
        assert r.status_code == 422
