"""Unified message analysis (ARCHITECTURE.md §4.2): SMS, WhatsApp, email, job, loan,
investment, lottery, shopping, donation, payment, call descriptions and (later) screenshots."""

import re
import unicodedata
from datetime import UTC, datetime
from typing import Literal

from pydantic import BaseModel, Field

from app.core.ids import uuid7
from app.modules.messages.rules import RULES_VERSION, run_rules
from app.modules.risk.engine import ENGINE_VERSION, assess
from app.modules.risk.official import ALL as OFFICIAL
from app.modules.risk.schemas import (
    Assessment,
    Classification,
    Evidence,
    Indicator,
    ProviderResult,
    Recommendation,
    Severity,
    Subject,
)  # fmt: skip
from app.modules.urls.normalize import InvalidUrlError
from app.modules.urls.service import analyze_url

MAX_TEXT = 5000
MAX_URLS = 5
MSG_ENGINE_VERSION = f"msg-1.0.0+{RULES_VERSION}+{ENGINE_VERSION}"

MessageContext = Literal[
    "sms", "whatsapp", "email", "job", "loan", "investment", "lottery", "shopping", "donation",
    "payment", "call", "other",
]  # fmt: skip
CONTEXT_LABEL: dict[str, str] = {
    "sms": "SMS", "whatsapp": "WhatsApp message", "email": "Email", "job": "Job offer",
    "loan": "Loan offer", "investment": "Investment offer", "lottery": "Prize or lottery message",
    "shopping": "Shopping offer", "donation": "Donation request", "payment": "Payment request",
    "call": "Phone call", "other": "Message",
}  # fmt: skip

CallerKind = Literal[
    "bank", "police_or_government", "courier", "telecom", "customer_support", "investment",
    "employer", "family_or_friend", "other",
]  # fmt: skip
CallRequest = Literal[
    "otp", "pin_or_password", "card_details", "remote_app", "payment", "personal_documents",
    "stay_on_call", "video_call", "none",
]  # fmt: skip
CallPressure = Literal[
    "urgency", "arrest_or_legal_threat", "account_block", "secrecy", "prize", "none"
]


class CallDescription(BaseModel):
    claimed_caller: CallerKind
    requests: list[CallRequest] = Field(default_factory=lambda: list[CallRequest](), max_length=9)
    pressure: list[CallPressure] = Field(default_factory=lambda: list[CallPressure](), max_length=6)
    description: str = Field(default="", max_length=2000)


_URL_RE = re.compile(
    r"(?:https?://|www\.)[^\s<>\"']+|\b[a-z0-9-]{2,}\.(?:ly|gl|gy|in|com|co|org|net|xyz|top|link|me|io|cc|to|at|info|site|online|shop|app)/[^\s<>\"']*",
    re.IGNORECASE,
)
_UPI_RE = re.compile(
    r"\b[a-z0-9._-]{2,}@(?:ok\w+|ybl|ibl|axl|paytm|upi|apl|yapl|fbl|sbi|hdfcbank|icici|axisbank|kotak|pnb|boi|barodampay|jio|freecharge|ikwik|waicici|wahdfcbank|wasbi|waaxis)\b",
    re.IGNORECASE,
)
_PHONE_RE = re.compile(r"(?<!\d)(?:\+91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}(?!\d)")

_CALL_REQUEST_INDICATORS: dict[str, tuple[str, Severity, str, str]] = {
    "otp": ("CALL_ASKED_OTP", "critical", "The caller asked for an OTP", "No bank, company or official ever needs your OTP. Sharing it lets them take money or your account."),
    "pin_or_password": ("CALL_ASKED_PIN", "critical", "The caller asked for a PIN or password", "Nobody genuine asks for your UPI PIN, ATM PIN or passwords over the phone."),
    "card_details": ("CALL_ASKED_CARD", "high", "The caller asked for card details", "Card number, expiry and CVV together let anyone make payments."),
    "remote_app": ("CALL_REMOTE_APP", "critical", "The caller asked you to install an app", "Screen-sharing apps give the caller control of your phone and bank apps."),
    "payment": ("CALL_ASKED_PAYMENT", "high", "The caller asked you to pay or transfer money", "Unexpected demands for payment over a call are a hallmark of fraud."),
    "personal_documents": ("CALL_ASKED_DOCUMENTS", "medium", "The caller asked for Aadhaar, PAN or bank details", "These can be misused to open loans or accounts in your name."),
    "stay_on_call": ("CALL_KEEP_ON_LINE", "high", "The caller told you not to hang up", "Keeping you on the line stops you from checking with anyone else."),
    "video_call": ("CALL_VIDEO_DEMAND", "high", "The caller demanded a video call", "'Digital arrest' scams use video calls with fake uniforms and offices."),
}  # fmt: skip
_CALL_PRESSURE_INDICATORS: dict[str, tuple[str, Severity, str, str]] = {
    "urgency": ("CALL_URGENCY", "medium", "The caller rushed you", "Rushing you is meant to stop you from thinking or checking."),
    "arrest_or_legal_threat": ("CALL_LEGAL_THREAT", "critical", "The caller threatened arrest or legal action", "Police and agencies don't threaten arrest over the phone or ask for money to close a case."),
    "account_block": ("CALL_BLOCK_THREAT", "high", "The caller threatened to block your account or SIM", "Threats of blocking are used to create panic."),
    "secrecy": ("CALL_SECRECY", "high", "The caller told you to keep it secret", "Being told not to tell anyone is a strong sign of a scam."),
    "prize": ("CALL_PRIZE", "medium", "The caller said you won something", "Prize calls end with a fee or a request for details."),
}  # fmt: skip


def _preprocess(text: str) -> tuple[str, bool]:
    clean = unicodedata.normalize("NFKC", text).replace("\u200b", "").strip()
    clean = re.sub(r"[ \t]+", " ", clean)
    return (clean[:MAX_TEXT], len(clean) > MAX_TEXT)


def _call_to_indicators(call: CallDescription) -> list[Indicator]:
    out: list[Indicator] = []
    for key in call.requests:
        if key in _CALL_REQUEST_INDICATORS:
            code, sev, title, expl = _CALL_REQUEST_INDICATORS[key]
            out.append(
                Indicator(
                    code=code,
                    severity=sev,
                    title=title,
                    explanation=expl,
                    source_type="user_provided",
                )
            )
    for key in call.pressure:
        if key in _CALL_PRESSURE_INDICATORS:
            code, sev, title, expl = _CALL_PRESSURE_INDICATORS[key]
            out.append(
                Indicator(
                    code=code,
                    severity=sev,
                    title=title,
                    explanation=expl,
                    source_type="user_provided",
                )
            )
    asks_risky = {"otp", "pin_or_password", "remote_app", "payment", "video_call"} & set(
        call.requests
    )
    authority_threat = (
        call.claimed_caller == "police_or_government" and "arrest_or_legal_threat" in call.pressure
    )
    if (
        call.claimed_caller in ("bank", "police_or_government", "telecom") and asks_risky
    ) or authority_threat:
        out.append(
            Indicator(
                code="CALL_IMPERSONATION_PATTERN",
                severity="critical",
                title="Matches a common impersonation scam",
                explanation="Someone claiming to be a bank, the police or a telecom company and asking for OTPs, payments, apps or video calls is the standard pattern of impersonation fraud.",
                source_type="heuristic",
            )
        )
    return out


def _summary(cls: Classification, context: str, indicators: list[Indicator]) -> str:
    label = CONTEXT_LABEL.get(context, "Message").lower()
    order = ("info", "low", "medium", "high", "critical")
    top = sorted(indicators, key=lambda i: order.index(i.severity), reverse=True)[:2]
    signs = " and ".join(t.title[0].lower() + t.title[1:] for t in top)
    match cls:
        case "critical":
            action = (
                "Hang up, and don't pay or share anything."
                if context == "call"
                else "Don't reply, pay or share anything."
            )
            return f"This {label} matches known scam patterns: {signs}. {action}"
        case "high":
            return f"This {label} shows serious scam warning signs: {signs}."
        case "medium":
            return f"This {label} has some warning signs ({signs}). Verify it through an official channel before acting."
        case "low":
            return f"We found a minor warning sign in this {label}. Stay cautious and verify if unsure."
        case "unable_to_verify":
            return f"We couldn't fully check this {label}."
        case _:
            return f"Our built-in checks didn't find common scam patterns in this {label}. That isn't a guarantee it's genuine."


def _recommendations(cls: Classification, context: str, codes: set[str]) -> list[Recommendation]:
    recs: list[Recommendation] = []
    risky = cls in ("critical", "high", "medium")
    if context == "call":
        if risky:
            recs.append(
                Recommendation(
                    priority=1,
                    text="End the call. You can hang up on anyone, even if they claim to be police or the bank.",
                )
            )
            recs.append(
                Recommendation(
                    priority=2,
                    text="Call the organisation back yourself using the number on their official website, your card or passbook.",
                )
            )
        else:
            recs.append(
                Recommendation(
                    priority=1,
                    text="If anything felt off, call the organisation back on its official number before doing what the caller asked.",
                )
            )
    elif risky:
        recs.append(
            Recommendation(
                priority=1,
                text="Don't reply, click links, call numbers in the message, or share OTPs, PINs or documents.",
            )
        )
        recs.append(
            Recommendation(
                priority=2,
                text="If it claims to be from a company or bank, contact them yourself using their official app or website.",
            )
        )
    else:
        recs.append(
            Recommendation(
                priority=1,
                text="If you weren't expecting this, confirm with the sender another way before acting on it.",
            )
        )
    if risky:
        recs.append(
            Recommendation(
                priority=2,
                text="If you already paid or shared an OTP, call your bank immediately, then call 1930.",
                link="/help",
            )
        )
        recs.append(
            Recommendation(
                priority=3,
                text="Block the sender and report the message as spam in your messaging app.",
            )
        )
    if "REMOTE_ACCESS_APP" in codes or "CALL_REMOTE_APP" in codes or "APK_DOWNLOAD" in codes:
        recs.insert(
            1,
            Recommendation(
                priority=1,
                text="If you installed an app they asked for, uninstall it now, then change your banking passwords from another device.",
            ),
        )
    return recs[:5]


async def analyze_message(
    context: MessageContext, text: str = "", call: CallDescription | None = None
) -> Assessment:
    now = datetime.now(UTC)
    raw = call.description if call else text
    clean, truncated = _preprocess(raw)

    indicators: list[Indicator] = _call_to_indicators(call) if call else []
    evidence: list[Evidence] = []
    if call:
        evidence.append(
            Evidence(
                source_type="user_provided",
                source_name="Your description",
                finding=f"Caller claimed to be: {call.claimed_caller.replace('_', ' ')}",
                observed_at=now,
            )
        )

    for hit in run_rules(clean, context):
        indicators.append(
            Indicator(
                code=hit.rule.code,
                title=hit.rule.title,
                explanation=hit.rule.explanation,
                severity=hit.severity,
                source_type="deterministic",
            )
        )
        evidence.append(
            Evidence(
                source_type="deterministic",
                source_name="Scam pattern rules",
                finding=hit.rule.title,
                detail=f"“{hit.snippet}”",
                observed_at=now,
            )
        )

    providers: dict[str, ProviderResult] = {}
    urls = list(dict.fromkeys(m.group(0).rstrip(".,);:!?") for m in _URL_RE.finditer(clean)))[
        :MAX_URLS
    ]
    for u in urls:
        try:
            ua = await analyze_url(u, "payment" if context == "payment" else "link")
        except InvalidUrlError:
            continue
        for p in ua.providers:
            providers.setdefault(p.name, p)
        site = ua.subject.registrable_domain or ua.subject.display
        if ua.classification in ("critical", "high", "medium"):
            worst = ua.indicators[0] if ua.indicators else None
            indicators.append(
                Indicator(
                    code="RISKY_LINK",
                    severity="high" if ua.classification != "medium" else "medium",
                    title=f"Contains a risky link ({site})",
                    explanation=worst.explanation
                    if worst
                    else "The link in this message has warning signs.",
                    source_type="deterministic",
                )
            )
        evidence.append(
            Evidence(
                source_type="deterministic",
                source_name="Link check",
                finding=f"Link to {site}: {ua.classification.replace('_', ' ')}",
                detail=ua.subject.normalized,
                observed_at=now,
            )
        )
    if urls and not any(i.code == "RISKY_LINK" for i in indicators):
        indicators.append(
            Indicator(
                code="CONTAINS_LINK",
                severity="info",
                title="Contains a link",
                explanation="Links in unexpected messages deserve extra care.",
                source_type="deterministic",
            )
        )

    upi_ids = list(dict.fromkeys(m.group(0) for m in _UPI_RE.finditer(clean)))[:3]
    if upi_ids:
        evidence.append(
            Evidence(
                source_type="deterministic",
                source_name="Payment details found",
                finding="Mentions a UPI ID",
                detail=", ".join(upi_ids),
                observed_at=now,
            )
        )
        if context in ("payment", "job", "loan", "lottery", "investment", "donation") or any(
            i.code in ("UPFRONT_FEE", "PRIZE_OR_LOTTERY", "GUARANTEED_RETURNS") for i in indicators
        ):
            indicators.append(
                Indicator(
                    code="PAY_TO_PERSONAL_UPI",
                    severity="medium",
                    title="Asks you to pay a personal UPI ID",
                    explanation="Payments to an individual's UPI ID can't easily be reversed. Real companies collect money through official, verifiable channels.",
                    source_type="heuristic",
                )
            )
    phones = list(dict.fromkeys(m.group(0) for m in _PHONE_RE.finditer(clean)))[:3]
    if phones:
        evidence.append(
            Evidence(
                source_type="deterministic",
                source_name="Contact details found",
                finding="Asks you to contact a phone number",
                detail=", ".join(phones),
                observed_at=now,
            )
        )

    providers["ChakraView AI"] = ProviderResult(name="ChakraView AI", status="not_configured")
    result = assess(
        indicators,
        list(providers.values()),
        requires_reputation=False,
        ai_available=False,
        truncated=truncated,
    )
    codes = {i.code for i in indicators}
    display = (
        f"{CONTEXT_LABEL.get(context, 'Message')} · {len(clean):,} characters"
        if not call
        else f"Phone call · caller claimed {call.claimed_caller.replace('_', ' ')}"
    )

    return Assessment(
        id=str(uuid7()),
        input_kind="call" if call else "message",
        context=context,
        subject=Subject(display=display),
        classification=result.classification,
        summary=_summary(
            result.classification, context, [i for i in indicators if i.severity != "info"]
        ),
        confidence=result.confidence,
        indicators=indicators,
        evidence=evidence,
        providers=list(providers.values()),
        recommendations=_recommendations(result.classification, context, codes),
        limitations=result.limitations,
        official_resources=list(OFFICIAL) if result.classification in ("critical", "high") else [],
        engine_version=MSG_ENGINE_VERSION,
        analyzed_at=now,
    )
