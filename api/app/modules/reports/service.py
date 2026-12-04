"""Scan history + saved reports. Stores metadata by default; full assessments only on Save."""

import json
import uuid

from sqlalchemy.ext.asyncio import AsyncSession

from app.core import cache
from app.modules.auth.sessions import CurrentUser
from app.modules.reports.models import ScanRecord
from app.modules.risk.schemas import Assessment

HOLD_SECONDS = 30 * 60

_MESSAGE_LABELS = {
    "sms": "SMS", "whatsapp": "WhatsApp message", "email": "Email", "job": "Job offer",
    "loan": "Loan offer", "investment": "Investment offer", "lottery": "Prize or lottery message",
    "shopping": "Shopping offer", "donation": "Donation request", "payment": "Payment request",
    "other": "Message",
}  # fmt: skip


def subject_label(a: Assessment) -> str:
    """A non-sensitive label: the website's domain for links, a type label for messages."""
    if a.input_kind in ("url", "qr"):
        return (a.subject.registrable_domain or "Web address")[:120]
    if a.input_kind == "call":
        return "Phone call"
    return _MESSAGE_LABELS.get(a.context, "Message")


def _hold_key(owner_id: uuid.UUID, scan_id: str) -> str:
    return f"hold:{owner_id}:{scan_id}"


async def record_scan(db: AsyncSession, user: CurrentUser, a: Assessment) -> None:
    db.add(
        ScanRecord(
            id=uuid.UUID(a.id),
            owner_id=user.id,
            input_kind=a.input_kind,
            context=a.context[:40],
            classification=a.classification,
            confidence=a.confidence.level,
            subject_label=subject_label(a),
            indicator_codes=sorted({i.code for i in a.indicators}),
            provider_summary=[
                p.model_dump(mode="json", include={"name", "status", "checked_at"})
                for p in a.providers
            ],
            engine_version=a.engine_version[:80],
        )
    )
    await db.commit()
    await cache.set_value(_hold_key(user.id, a.id), a.model_dump_json(), HOLD_SECONDS)


async def held_assessment(owner_id: uuid.UUID, scan_id: uuid.UUID) -> dict[str, object] | None:
    raw = await cache.get_value(_hold_key(owner_id, str(scan_id)))
    return json.loads(raw) if raw else None
