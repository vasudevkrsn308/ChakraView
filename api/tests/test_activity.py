"""/me/activity: real numbers from the user's own records only (UPGRADE_PLAN.md phase 6)."""

import httpx
import pytest

from tests.conftest import make_client

PW = "blue-river-mango-42"
RISKY = "http://sbi-kyc-update.example-alerts.top/verify-account"


async def _register(c: httpx.AsyncClient, email: str) -> None:
    r = await c.post("/api/v1/auth/register", json={"email": email, "password": PW})
    assert r.status_code == 201


@pytest.mark.db
async def test_new_account_has_empty_but_complete_activity(client: httpx.AsyncClient) -> None:
    await _register(client, "fresh@example.com")
    data = (await client.get("/api/v1/me/activity")).json()["data"]
    assert len(data["days"]) == 30
    assert all(d["danger"] == d["caution"] == d["clear"] == d["unknown"] == 0 for d in data["days"])
    assert data["by_kind"] == {"url": 0, "message": 0, "qr": 0, "call": 0}
    assert data["alerts"] == []
    assert [e["event"] for e in data["account_events"]] == ["auth.register"]


@pytest.mark.db
async def test_checks_show_up_and_stay_private(client: httpx.AsyncClient) -> None:
    await _register(client, "owner@example.com")
    r = await client.post("/api/v1/urls/analyze", json={"url": RISKY})
    assert r.status_code == 200
    data = (await client.get("/api/v1/me/activity")).json()["data"]
    assert data["by_kind"]["url"] == 1
    assert sum(d["danger"] for d in data["days"]) == 1
    assert len(data["alerts"]) == 1 and data["alerts"][0]["report_id"] is None
    assert data["alerts"][0]["subject_label"].endswith("example-alerts.top")

    # Another account sees none of it (IDOR, AGENTS.md §6).
    async with make_client() as other:
        await _register(other, "stranger@example.com")
        theirs = (await other.get("/api/v1/me/activity")).json()["data"]
        assert theirs["alerts"] == [] and theirs["by_kind"]["url"] == 0


async def test_requires_sign_in() -> None:
    async with make_client() as anon:
        assert (await anon.get("/api/v1/me/activity")).status_code == 401
