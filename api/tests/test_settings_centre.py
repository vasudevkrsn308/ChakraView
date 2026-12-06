"""Settings centre + analytics range: preferences persist, history can be erased, own data only."""

import httpx
import pytest

from tests.conftest import make_client

RISKY = "http://sbi-kyc-update.example-alerts.top/verify-account"


async def _register(c: httpx.AsyncClient, email: str) -> None:
    r = await c.post("/api/v1/auth/register", json={"email": email, "password": "blue-river-mango-42"})
    assert r.status_code == 201


@pytest.mark.db
async def test_activity_range(client: httpx.AsyncClient) -> None:
    await _register(client, "range@example.com")
    for days in (7, 90):
        data = (await client.get(f"/api/v1/me/activity?days={days}")).json()["data"]
        assert len(data["days"]) == days
    assert (await client.get("/api/v1/me/activity?days=3")).status_code == 422
    assert (await client.get("/api/v1/me/activity?days=365")).status_code == 422


@pytest.mark.db
async def test_preferences_persist_and_validate(client: httpx.AsyncClient) -> None:
    await _register(client, "prefs@example.com")
    p = (await client.get("/api/v1/me/preferences")).json()["data"]
    assert p == {"notify_in_app": True, "notify_email_security": True, "language": "en"}
    r = await client.patch("/api/v1/me/preferences", json={"notify_in_app": False, "language": "ta"})
    assert r.status_code == 200
    p = (await client.get("/api/v1/me/preferences")).json()["data"]
    assert p == {"notify_in_app": False, "notify_email_security": True, "language": "ta"}
    for bad in [{"language": "fr"}, {"notify_in_app": "yes"}, {"theme": "dark"}]:
        assert (await client.patch("/api/v1/me/preferences", json=bad)).status_code == 422


@pytest.mark.db
async def test_clear_history_keeps_saved_reports_and_others_data(client: httpx.AsyncClient) -> None:
    await _register(client, "clear@example.com")
    first = (await client.post("/api/v1/urls/analyze", json={"url": RISKY})).json()["data"]
    await client.post("/api/v1/urls/analyze", json={"url": "https://www.example.com/"})
    scans = (await client.get("/api/v1/scans")).json()["data"]
    keep = next(s for s in scans if s["subject_label"].endswith("example-alerts.top"))
    assert (await client.post("/api/v1/reports", json={"scan_id": keep["id"]})).status_code == 201
    assert first

    async with make_client() as other:
        await _register(other, "bystander@example.com")
        await other.post("/api/v1/urls/analyze", json={"url": RISKY})

        r = await client.delete("/api/v1/scans")
        assert r.status_code == 200 and r.json()["data"]["deleted"] == 1
        left = (await client.get("/api/v1/scans")).json()["data"]
        assert [s["id"] for s in left] == [keep["id"]]
        assert len((await other.get("/api/v1/scans")).json()["data"]) == 1


async def test_requires_sign_in() -> None:
    async with make_client() as anon:
        assert (await anon.get("/api/v1/me/preferences")).status_code == 401
        assert (await anon.delete("/api/v1/scans")).status_code in (401, 403)
