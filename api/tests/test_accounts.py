"""Accounts, sessions, CSRF, ownership (IDOR), saved reports, learning progress, export, deletion.

Runs against the Neon `test` branch; tables are emptied before each test.
"""

import httpx
import pytest
from sqlalchemy import select, text

from app.core import cache
from app.core.db import get_engine
from tests.conftest import CSRF, make_client

pytestmark = pytest.mark.db

PW = "blue-river-mango-42"
SCAM_URL = "http://sbi-kyc-update.example-alerts.top/verify-account"


async def register(
    c: httpx.AsyncClient, email: str = "asha@example.com", pw: str = PW
) -> httpx.Response:
    return await c.post("/api/v1/auth/register", json={"email": email, "password": pw})


async def scalar(sql: str, **params: object) -> object:
    async with get_engine().connect() as conn:
        return (await conn.execute(text(sql), params)).scalar()


# ---------- registration & login ----------


async def test_register_creates_account_and_signs_in(client: httpx.AsyncClient) -> None:
    r = await register(client, "Asha@Example.COM")
    assert r.status_code == 201
    assert r.json()["data"]["email"] == "asha@example.com"  # normalised
    cookie = r.headers["set-cookie"]
    assert "cv_session=" in cookie and "HttpOnly" in cookie and "samesite=lax" in cookie.lower()
    me = (await client.get("/api/v1/auth/me")).json()["data"]
    assert me["email"] == "asha@example.com"
    # Stored as Argon2id hash, never plaintext.
    stored = await scalar("select password_hash from users")
    assert isinstance(stored, str) and stored.startswith("$argon2id$") and PW not in stored
    # Session token is stored only as a keyed hash.
    token = client.cookies.get("cv_session")
    assert (
        token
        and await scalar(
            "select count(*) from sessions where token_hash = convert_to(:t, 'UTF8')", t=token
        )
        == 0
    )


@pytest.mark.parametrize(
    ("pw", "msg"),
    [("short1", "at least 10"), ("password123", "too easy"), ("asha-is-great-123", "email name")],
)
async def test_weak_passwords_rejected(client: httpx.AsyncClient, pw: str, msg: str) -> None:
    r = await register(client, "asha@example.com", pw)
    assert r.status_code == 422
    assert msg in r.json()["error"]["message"]


async def test_duplicate_email_conflict(client: httpx.AsyncClient) -> None:
    assert (await register(client)).status_code == 201
    async with make_client() as other:
        r = await register(other)
    assert r.status_code == 409


async def test_login_logout_and_uniform_errors(client: httpx.AsyncClient) -> None:
    await register(client)
    await client.post("/api/v1/auth/logout")
    assert (await client.get("/api/v1/auth/me")).json()["data"] is None

    wrong = await client.post(
        "/api/v1/auth/login", json={"email": "asha@example.com", "password": "nope-nope-nope"}
    )
    unknown = await client.post(
        "/api/v1/auth/login", json={"email": "nobody@example.com", "password": "nope-nope-nope"}
    )
    assert wrong.status_code == unknown.status_code == 401
    assert wrong.json()["error"]["message"] == unknown.json()["error"]["message"]

    ok = await client.post("/api/v1/auth/login", json={"email": "ASHA@example.com", "password": PW})
    assert ok.status_code == 200
    assert (await client.get("/api/v1/auth/me")).json()["data"]["email"] == "asha@example.com"


async def test_account_locks_after_repeated_failures(client: httpx.AsyncClient) -> None:
    await register(client)
    await client.post("/api/v1/auth/logout")
    for _ in range(10):
        await client.post(
            "/api/v1/auth/login", json={"email": "asha@example.com", "password": "wrong-wrong-1"}
        )
    locked = await scalar("select locked_until is not null from users")
    assert locked is True
    # A locked account answers like any rate-limited email, so lockout doesn't reveal accounts.
    r = await client.post("/api/v1/auth/login", json={"email": "asha@example.com", "password": PW})
    assert r.status_code == 429 and r.json()["error"]["message"].startswith("Too many requests.")


async def test_audit_log_records_auth_events_without_secrets(client: httpx.AsyncClient) -> None:
    await register(client)
    await client.post("/api/v1/auth/logout")
    await client.post(
        "/api/v1/auth/login", json={"email": "asha@example.com", "password": "wrong-wrong-1"}
    )
    async with get_engine().connect() as conn:
        rows = (
            await conn.execute(text("select event, meta::text from audit_events order by id"))
        ).all()
    events = [r[0] for r in rows]
    assert events[:3] == ["auth.register", "auth.logout", "auth.login.failure"]
    assert all(PW not in r[1] and "asha" not in r[1] for r in rows)


# ---------- CSRF ----------


async def test_state_changes_need_csrf_token_and_our_origin() -> None:
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=make_client()._transport.app), base_url="http://test"
    ) as bare:  # type: ignore[attr-defined]
        r = await bare.post(
            "/api/v1/auth/register", json={"email": "x@example.com", "password": PW}
        )
        assert r.status_code == 403
    async with make_client() as c:
        r = await c.post(
            "/api/v1/auth/register",
            json={"email": "x@example.com", "password": PW},
            headers={"Origin": "https://evil.example"},
        )
        assert r.status_code == 403
        c.headers["X-CSRF-Token"] = "different"
        r = await c.post("/api/v1/auth/register", json={"email": "x@example.com", "password": PW})
        assert r.status_code == 403
        c.headers["X-CSRF-Token"] = CSRF
        assert (
            await c.post("/api/v1/auth/register", json={"email": "x@example.com", "password": PW})
        ).status_code == 201


async def test_csrf_endpoint_issues_cookie() -> None:
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=make_client()._transport.app), base_url="http://test"
    ) as bare:  # type: ignore[attr-defined]
        r = await bare.get("/api/v1/auth/csrf")
        token = r.json()["data"]["token"]
        assert bare.cookies.get("cv_csrf") == token and len(token) >= 40


# ---------- sessions & password ----------


async def test_sessions_list_revoke_and_password_change(client: httpx.AsyncClient) -> None:
    await register(client)
    async with make_client() as phone:
        await phone.post(
            "/api/v1/auth/login",
            json={"email": "asha@example.com", "password": PW},
            headers={"User-Agent": "Mozilla/5.0 (Linux; Android 14) Chrome/130"},
        )
        sessions = (await client.get("/api/v1/auth/sessions")).json()["data"]
        assert len(sessions) == 2 and sum(s["current"] for s in sessions) == 1
        assert any(s["ua_label"] == "Chrome on Android" for s in sessions)

        r = await client.post(
            "/api/v1/auth/password/change", json={"current_password": "wrong", "new_password": "x"}
        )
        assert r.status_code == 422
        r = await client.post(
            "/api/v1/auth/password/change",
            json={"current_password": PW, "new_password": "green-tiger-paper-77"},
        )
        assert r.status_code == 204
        # Other device is signed out; this one stays signed in.
        assert (await phone.get("/api/v1/auth/me")).json()["data"] is None
        assert (await client.get("/api/v1/auth/me")).json()["data"] is not None

    other_id = "00000000-0000-7000-8000-000000000000"
    assert (await client.delete(f"/api/v1/auth/sessions/{other_id}")).status_code == 404


# ---------- scans, reports, ownership ----------


async def test_signed_in_checks_are_recorded_as_metadata_only(client: httpx.AsyncClient) -> None:
    anon = await client.post(
        "/api/v1/messages/analyze",
        json={"context": "sms", "text": "Share the OTP now please urgent"},
    )
    assert anon.status_code == 200
    assert await scalar("select count(*) from scan_records") == 0  # anonymous: nothing stored

    await register(client)
    secret_text = "Share the OTP 991122 with me urgently to unlock refund"
    r = await client.post("/api/v1/messages/analyze", json={"context": "sms", "text": secret_text})
    assert r.status_code == 200
    async with get_engine().connect() as conn:
        row = (
            await conn.execute(
                text(
                    "select subject_label, indicator_codes, provider_summary::text from scan_records"
                )
            )
        ).one()
    assert row[0] == "SMS"
    assert "OTP_OR_PIN_REQUEST" in row[1]
    assert "991122" not in str(row) and "unlock" not in str(row)  # never the message text


async def test_save_report_then_fetch_and_ownership(client: httpx.AsyncClient) -> None:
    await register(client)
    scan = (await client.post("/api/v1/urls/analyze", json={"url": SCAM_URL})).json()["data"]

    saved = await client.post(
        "/api/v1/reports", json={"scan_id": scan["id"], "title": "Fake SBI link"}
    )
    assert saved.status_code == 201
    report_id = saved.json()["data"]["id"]
    again = await client.post("/api/v1/reports", json={"scan_id": scan["id"]})
    assert again.json()["data"]["id"] == report_id  # idempotent

    full = (await client.get(f"/api/v1/reports/{report_id}")).json()["data"]
    assert full["assessment"]["id"] == scan["id"] and full["assessment"]["classification"] in (
        "high",
        "critical",
    )
    history = (await client.get("/api/v1/scans")).json()["data"]
    assert (
        history[0]["report_id"] == report_id and history[0]["subject_label"] == "example-alerts.top"
    )

    # Another user can't see, save or delete it (404, not 403: no existence leak).
    async with make_client() as mallory:
        await register(mallory, "mallory@example.com")
        assert (await mallory.get(f"/api/v1/reports/{report_id}")).status_code == 404
        assert (await mallory.delete(f"/api/v1/reports/{report_id}")).status_code == 404
        assert (await mallory.delete(f"/api/v1/scans/{scan['id']}")).status_code == 404
        assert (
            await mallory.post("/api/v1/reports", json={"scan_id": scan["id"]})
        ).status_code == 404
        assert (await mallory.get("/api/v1/reports")).json()["data"] == []

    assert (await client.delete(f"/api/v1/reports/{report_id}")).status_code == 204
    assert (await client.get(f"/api/v1/reports/{report_id}")).status_code == 404


async def test_saving_expired_result_is_conflict(client: httpx.AsyncClient) -> None:
    await register(client)
    scan = (await client.post("/api/v1/urls/analyze", json={"url": "example.com"})).json()["data"]
    cache.clear_memory()  # simulate the 30-minute hold expiring
    r = await client.post("/api/v1/reports", json={"scan_id": scan["id"]})
    assert r.status_code == 409


async def test_private_endpoints_require_sign_in(client: httpx.AsyncClient) -> None:
    for method, path in [
        ("GET", "/api/v1/scans"), ("GET", "/api/v1/reports"), ("GET", "/api/v1/me/overview"),
        ("GET", "/api/v1/me/export"), ("GET", "/api/v1/learning/progress"), ("GET", "/api/v1/auth/sessions"),
    ]:  # fmt: skip
        assert (await client.request(method, path)).status_code == 401, path


# ---------- learning progress ----------


async def test_learning_progress_keeps_best_score_and_completion(client: httpx.AsyncClient) -> None:
    await register(client)
    url = "/api/v1/learning/progress/upi-receiving-vs-paying"
    assert (
        await client.put(url, json={"status": "completed", "quiz_score": 67})
    ).status_code == 200
    await client.put(url, json={"status": "completed", "quiz_score": 33})
    await client.put(url, json={"status": "started"})
    rows = (await client.get("/api/v1/learning/progress")).json()["data"]
    assert rows == [
        {**rows[0], "lesson_id": "upi-receiving-vs-paying", "status": "completed", "quiz_score": 67}
    ]
    assert (
        await client.put("/api/v1/learning/progress/not-a-lesson", json={"status": "started"})
    ).status_code == 404


# ---------- dashboard, export, deletion ----------


async def test_overview_export_and_account_deletion(client: httpx.AsyncClient) -> None:
    await register(client)
    empty = (await client.get("/api/v1/me/overview")).json()["data"]
    assert empty["scans_30d"] == {} and empty["recent_scans"] == [] and empty["saved_reports"] == 0

    await client.post("/api/v1/urls/analyze", json={"url": SCAM_URL})
    await client.put(
        "/api/v1/learning/progress/otp-pin-password",
        json={"status": "completed", "quiz_score": 100},
    )
    ov = (await client.get("/api/v1/me/overview")).json()["data"]
    assert (
        sum(ov["scans_30d"].values()) == 1
        and ov["lessons_completed"] == 1
        and ov["lessons_total"] == 4
    )

    export = await client.get("/api/v1/me/export")
    assert "attachment" in export.headers["content-disposition"]
    body = export.text
    assert "asha@example.com" in body
    assert "password_hash" not in body and "$argon2" not in body and PW not in body
    assert "token_hash" not in body

    assert (
        await client.request("DELETE", "/api/v1/me", json={"password": "wrong"})
    ).status_code == 422
    assert (await client.request("DELETE", "/api/v1/me", json={"password": PW})).status_code == 204
    assert await scalar("select count(*) from users") == 0
    assert await scalar("select count(*) from scan_records") == 0  # cascaded
    assert await scalar("select count(*) from audit_events where event = 'account.deleted'") == 1
    r = await client.post("/api/v1/auth/login", json={"email": "asha@example.com", "password": PW})
    assert r.status_code == 401


async def test_users_table_has_no_plaintext_passwords_anywhere() -> None:
    from app.modules.users.models import User

    assert "password" not in {c.name for c in User.__table__.columns} - {"password_hash"}
    _ = select(User)  # model importable
