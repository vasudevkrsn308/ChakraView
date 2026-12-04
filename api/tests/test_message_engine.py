"""Message engine against fictional scam and genuine messages.

Phone numbers, UPI IDs and links are invented; domains use the reserved .test TLD.
This is a regression set, not an accuracy claim (see PRD §13 evaluation dataset).
"""

import httpx
import pytest

from app.modules.messages.service import CallDescription, analyze_message

SCAMS = [
    (
        "sms",
        "Dear customer your SBI KYC has expired. Your account will be blocked today. Update immediately: http://sbi-kyc.example-alerts.test/update",
        {"ACCOUNT_BLOCK_THREAT", "URGENCY", "RISKY_LINK"},
        ("high", "critical"),
    ),
    (
        "whatsapp",
        "Congratulations! You have won Rs 25,00,000 in KBC lucky draw. Pay processing fee Rs 4,999 to winner99@ybl to claim prize money.",
        {"PRIZE_OR_LOTTERY", "UPFRONT_FEE", "PAY_TO_PERSONAL_UPI"},
        ("high", "critical"),
    ),
    (
        "job",
        "Part time job! Like YouTube videos and earn Rs 3000 per day. Pay registration fee 500 to start. Ghar baithe kamao.",
        {"TASK_JOB", "UPFRONT_FEE"},
        ("critical",),
    ),
    (
        "sms",
        "Dear consumer your electricity connection will be disconnected tonight at 9:30 pm. Please call electricity officer 9876543210 immediately.",
        {"UTILITY_DISCONNECTION", "URGENCY"},
        ("high", "critical"),
    ),
    (
        "whatsapp",
        "This is CBI officer. A parcel in your name with illegal drugs was seized by customs. You are under digital arrest. Don't tell anyone.",
        {"AUTHORITY_THREAT", "PARCEL_PROBLEM", "SECRECY"},
        ("critical",),
    ),
    (
        "payment",
        "You have received a refund of Rs 2,000. Enter your UPI PIN to receive the money in your account.",
        {"PIN_TO_RECEIVE_MONEY"},
        ("critical",),
    ),
    (
        "investment",
        "Join our VIP trading group. Guaranteed returns of 5% daily. Double your money in 30 days!",
        {"GUARANTEED_RETURNS"},
        ("critical",),
    ),
    (
        "sms",
        "Your bank account is suspended. Install AnyDesk and share the code with our executive to reactivate.",
        {"REMOTE_ACCESS_APP", "ACCOUNT_BLOCK_THREAT"},
        ("high", "critical"),
    ),
    (
        "whatsapp",
        "Download the new bank app from this link to update KYC: rewards-update.apk",
        {"APK_DOWNLOAD"},
        ("high", "critical"),
    ),
    (
        "sms",
        "Share the OTP you just received with me to complete your cashback.",
        {"OTP_OR_PIN_REQUEST"},
        ("high", "critical"),
    ),
]

GENUINE = [
    (
        "sms",
        "123456 is your OTP for login to your account. Valid for 5 minutes. Do not share this OTP with anyone. -Example Bank",
    ),
    ("sms", "Your order #4021 has been shipped and will arrive on Friday. Track it in the app."),
    ("whatsapp", "Hi! Are we still meeting for lunch tomorrow at 1? Let me know."),
    ("email", "Thank you for your payment of Rs 499. Your receipt is attached for your records."),
    ("sms", "Never share your UPI PIN or OTP with anyone. Bank staff will never ask for it."),
]


@pytest.mark.parametrize(("context", "text", "must_include", "allowed"), SCAMS)
async def test_scams_are_flagged(
    context: str, text: str, must_include: set[str], allowed: tuple[str, ...]
) -> None:
    a = await analyze_message(context, text)  # type: ignore[arg-type]
    found = {i.code for i in a.indicators}
    assert must_include <= found, f"missing {must_include - found}"
    assert a.classification in allowed, (a.classification, found)
    assert a.recommendations and a.limitations


@pytest.mark.parametrize(("context", "text"), GENUINE)
async def test_genuine_messages_are_not_alarming(context: str, text: str) -> None:
    a = await analyze_message(context, text)  # type: ignore[arg-type]
    assert a.classification in ("no_known_threat", "low"), [i.code for i in a.indicators]
    # Built-in rules only: confidence must not be "high" when nothing was found.
    assert a.confidence.level != "high"
    assert any("AI interpretation step is not available" in lim for lim in a.limitations)


async def test_call_impersonation_pattern() -> None:
    a = await analyze_message(
        "call",
        call=CallDescription(
            claimed_caller="bank",
            requests=["otp", "remote_app"],
            pressure=["account_block"],
            description="Said my card will be blocked and asked me to install QuickSupport",
        ),
    )
    codes = {i.code for i in a.indicators}
    assert {
        "CALL_ASKED_OTP",
        "CALL_REMOTE_APP",
        "CALL_IMPERSONATION_PATTERN",
        "REMOTE_ACCESS_APP",
    } <= codes
    assert a.classification == "critical"
    assert a.input_kind == "call"
    assert a.recommendations[0].text.startswith("End the call")


async def test_long_text_is_truncated_and_disclosed() -> None:
    a = await analyze_message("other", "hello there. " * 600)
    assert any("only the first part" in lim.lower() for lim in a.limitations)


async def test_message_endpoint(client: httpx.AsyncClient) -> None:
    r = await client.post("/api/v1/messages/analyze", json={"context": "sms", "text": SCAMS[0][1]})
    assert r.status_code == 200
    assert r.json()["data"]["classification"] in ("high", "critical")

    r = await client.post("/api/v1/messages/analyze", json={"context": "sms", "text": "   "})
    assert r.status_code == 422
    r = await client.post("/api/v1/messages/analyze", json={"context": "call"})
    assert r.status_code == 422
    r = await client.post(
        "/api/v1/messages/analyze",
        json={
            "context": "call",
            "call": {
                "claimed_caller": "police_or_government",
                "pressure": ["arrest_or_legal_threat"],
            },
        },
    )
    assert r.status_code == 200
    assert r.json()["data"]["classification"] == "critical"
