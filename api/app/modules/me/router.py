"""/api/v1/me: dashboard overview, data export, account deletion (API.md §3)."""

from datetime import UTC, datetime, timedelta
from typing import Annotated, Any, Literal

from fastapi import APIRouter, Depends, Query, Request, Response
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import Date, cast, delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_session
from app.core.errors import AppError
from app.core.ratelimit import RateLimit, enforce
from app.core.responses import Envelope, ok
from app.modules.audit.models import AuditEvent
from app.modules.audit.service import record
from app.modules.auth.deps import require_user
from app.modules.auth.security import email_subject, verify_password_async
from app.modules.auth.sessions import CurrentUser, clear_session_cookie, client_ip
from app.modules.learning.models import LearningProgress
from app.modules.learning.router import LESSON_IDS
from app.modules.reports.models import SavedReport, ScanRecord
from app.modules.users.models import Session, User, UserPreferences

router = APIRouter(prefix="/me", tags=["me"])
DB = Annotated[AsyncSession, Depends(get_session)]
Me = Annotated[CurrentUser, Depends(require_user)]


class RecentScan(BaseModel):
    id: str
    subject_label: str
    classification: str
    input_kind: str
    created_at: datetime


class Overview(BaseModel):
    email: str
    member_since: datetime
    scans_30d: dict[str, int]
    recent_scans: list[RecentScan]
    saved_reports: int
    lessons_completed: int
    lessons_total: int


class DeleteMeIn(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    password: str = Field(min_length=1, max_length=256)


@router.get("/overview", response_model=Envelope[Overview])
async def overview(user: Me, db: DB) -> Envelope[Overview]:
    """Real numbers only. Zeros stay zeros (the UI shows onboarding instead)."""
    row = await db.get(User, user.id)
    if row is None:
        raise AppError("UNAUTHENTICATED", 401)
    since = datetime.now(UTC) - timedelta(days=30)
    counts = dict(
        (
            await db.execute(
                select(ScanRecord.classification, func.count())
                .where(ScanRecord.owner_id == user.id, ScanRecord.created_at >= since)
                .group_by(ScanRecord.classification)
            )
        )
        .tuples()
        .all()
    )
    recent = (
        await db.execute(
            select(ScanRecord)
            .where(ScanRecord.owner_id == user.id)
            .order_by(ScanRecord.created_at.desc())
            .limit(5)
        )
    ).scalars()
    saved = (
        await db.execute(
            select(func.count()).select_from(SavedReport).where(SavedReport.owner_id == user.id)
        )
    ).scalar_one()
    completed = (
        await db.execute(
            select(func.count())
            .select_from(LearningProgress)
            .where(LearningProgress.owner_id == user.id, LearningProgress.status == "completed")
        )
    ).scalar_one()
    return ok(
        Overview(
            email=row.email,
            member_since=row.created_at,
            scans_30d=counts,
            recent_scans=[
                RecentScan(
                    id=str(s.id),
                    subject_label=s.subject_label,
                    classification=s.classification,
                    input_kind=s.input_kind,
                    created_at=s.created_at,
                )
                for s in recent
            ],
            saved_reports=saved,
            lessons_completed=completed,
            lessons_total=len(LESSON_IDS),
        )
    )


# ---------- Command Center activity (UPGRADE_PLAN.md phase 6) ----------

# Account events a person may want to see. Failed sign-ins are included (someone may be guessing).
ACCOUNT_EVENTS = (
    "auth.register",
    "auth.login.success",
    "auth.login.failure",
    "auth.logout",
    "auth.password.changed",
    "auth.password.reset",
    "auth.verify.confirmed",
    "session.revoked",
)
RISK_GROUP = {
    "critical": "danger",
    "high": "danger",
    "medium": "caution",
    "low": "caution",
    "no_known_threat": "clear",
    "unable_to_verify": "unknown",
}
TZ = "Asia/Kolkata"


class DayCount(BaseModel):
    date: str
    danger: int = 0
    caution: int = 0
    clear: int = 0
    unknown: int = 0


class AlertOut(BaseModel):
    id: str
    subject_label: str
    classification: str
    input_kind: str
    context: str
    created_at: datetime
    report_id: str | None


class AccountEventOut(BaseModel):
    event: str
    created_at: datetime
    device: str | None


class Activity(BaseModel):
    days: list[DayCount]
    by_kind: dict[str, int]
    alerts: list[AlertOut]
    account_events: list[AccountEventOut]


@router.get("/activity", response_model=Envelope[Activity])
async def activity(
    user: Me, db: DB, days: Annotated[int, Query(ge=7, le=90)] = 30
) -> Envelope[Activity]:
    """Everything here comes from the user's own records; nothing is estimated or invented.

    `days` (7-90, default 30) sets the window for `days` and `by_kind` (Analytics date range).
    """
    now = datetime.now(UTC)
    since = now - timedelta(days=days)
    day = cast(func.timezone(TZ, ScanRecord.created_at), Date)
    rows = (
        await db.execute(
            select(day, ScanRecord.classification, func.count())
            .where(ScanRecord.owner_id == user.id, ScanRecord.created_at >= since)
            .group_by(day, ScanRecord.classification)
        )
    ).tuples()
    by_day: dict[str, DayCount] = {}
    today = (now + timedelta(hours=5, minutes=30)).date()  # IST, no DST
    for i in range(days - 1, -1, -1):
        d = (today - timedelta(days=i)).isoformat()
        by_day[d] = DayCount(date=d)
    for d, cls, n in rows:
        key = d.isoformat()
        if key in by_day:
            group = RISK_GROUP.get(cls, "unknown")
            setattr(by_day[key], group, getattr(by_day[key], group) + n)

    kinds = dict(
        (
            await db.execute(
                select(ScanRecord.input_kind, func.count())
                .where(ScanRecord.owner_id == user.id, ScanRecord.created_at >= since)
                .group_by(ScanRecord.input_kind)
            )
        )
        .tuples()
        .all()
    )

    alert_rows = (
        await db.execute(
            select(ScanRecord, SavedReport.id)
            .outerjoin(SavedReport, SavedReport.scan_record_id == ScanRecord.id)
            .where(
                ScanRecord.owner_id == user.id,
                ScanRecord.created_at >= now - timedelta(days=90),
                ScanRecord.classification.in_(("critical", "high")),
            )
            .order_by(ScanRecord.created_at.desc())
            .limit(20)
        )
    ).tuples()
    alerts = [
        AlertOut(
            id=str(s.id),
            subject_label=s.subject_label,
            classification=s.classification,
            input_kind=s.input_kind,
            context=s.context,
            created_at=s.created_at,
            report_id=str(rid) if rid else None,
        )
        for s, rid in alert_rows
    ]

    events = (
        await db.execute(
            select(AuditEvent)
            .where(AuditEvent.actor_id == user.id, AuditEvent.event.in_(ACCOUNT_EVENTS))
            .order_by(AuditEvent.created_at.desc())
            .limit(12)
        )
    ).scalars()
    return ok(
        Activity(
            days=list(by_day.values()),
            by_kind={k: kinds.get(k, 0) for k in ("url", "message", "qr", "call")},
            alerts=alerts,
            account_events=[
                AccountEventOut(event=e.event, created_at=e.created_at, device=e.ua_label)
                for e in events
            ],
        )
    )


@router.get("/export")
async def export(user: Me, db: DB) -> JSONResponse:
    """Everything we hold about the user, as a JSON download (PRD J12)."""
    row = await db.get(User, user.id)
    if row is None:
        raise AppError("UNAUTHENTICATED", 401)

    def j(v: object) -> object:
        return v.isoformat() if isinstance(v, datetime) else v

    data: dict[str, Any] = {
        "exported_at": datetime.now(UTC).isoformat(),
        "account": {"email": row.email, "role": row.role, "created_at": j(row.created_at)},
        "sessions": [
            {"device": s.ua_label, "created_at": j(s.created_at), "last_seen_at": j(s.last_seen_at)}
            for s in (await db.execute(select(Session).where(Session.user_id == user.id))).scalars()
        ],
        "scan_history": [
            {
                "kind": s.input_kind,
                "context": s.context,
                "label": s.subject_label,
                "result": s.classification,
                "at": j(s.created_at),
            }
            for s in (
                await db.execute(select(ScanRecord).where(ScanRecord.owner_id == user.id))
            ).scalars()
        ],
        "saved_reports": [
            {"title": r.title, "saved_at": j(r.created_at), "assessment": r.assessment}
            for r in (
                await db.execute(select(SavedReport).where(SavedReport.owner_id == user.id))
            ).scalars()
        ],
        "learning_progress": [
            {"lesson": p.lesson_id, "status": p.status, "quiz_score": p.quiz_score}
            for p in (
                await db.execute(
                    select(LearningProgress).where(LearningProgress.owner_id == user.id)
                )
            ).scalars()
        ],
    }
    return JSONResponse(
        data, headers={"Content-Disposition": 'attachment; filename="chakraview-my-data.json"'}
    )


@router.delete("", status_code=204)
async def delete_me(body: DeleteMeIn, user: Me, request: Request, db: DB) -> Response:
    await enforce("auth.login", request, subject=email_subject(user.email))
    row = await db.get(User, user.id)
    if row is None or not await verify_password_async(row.password_hash, body.password):
        raise AppError(
            "VALIDATION_ERROR",
            422,
            "That password isn't right.",
            fields=[{"field": "password", "issue": "invalid"}],
        )
    await record(db, "account.deleted", actor_id=None, ip=client_ip(request))
    await db.execute(delete(User).where(User.id == user.id))  # cascades to all owned rows
    await db.commit()
    out = Response(status_code=204)
    clear_session_cookie(out)
    return out


# Built-in illustrated avatars (web/src/features/profile/avatars.tsx). No photo uploads.
AVATARS = tuple(f"bot-{i}" for i in range(1, 13))


class ProfileOut(BaseModel):
    display_name: str | None
    avatar: str | None = None


class ProfileIn(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid", str_strip_whitespace=True)
    display_name: str | None = Field(default=None, max_length=60, pattern=r"^[^<>\x00-\x1f]*$")
    avatar: str | None = Field(default=None, max_length=24)


async def _prefs(db: AsyncSession, user_id: Any) -> UserPreferences:
    prefs = await db.get(UserPreferences, user_id)
    if prefs is None:
        prefs = UserPreferences(
            user_id=user_id,
            theme="system",
            senior_mode=False,
            language="en",
            notify_in_app=True,
            notify_email_security=True,
        )
        db.add(prefs)
    return prefs


@router.get("/profile", response_model=Envelope[ProfileOut])
async def get_profile(user: Me, db: DB) -> Envelope[ProfileOut]:
    prefs = await db.get(UserPreferences, user.id)
    return ok(
        ProfileOut(
            display_name=prefs.display_name if prefs else None,
            avatar=prefs.avatar if prefs else None,
        )
    )


@router.patch(
    "/profile", response_model=Envelope[ProfileOut], dependencies=[Depends(RateLimit("writes"))]
)
async def update_profile(body: ProfileIn, user: Me, db: DB) -> Envelope[ProfileOut]:
    if body.avatar is not None and body.avatar not in AVATARS:
        raise AppError(
            "VALIDATION_ERROR", 422, fields=[{"field": "avatar", "issue": "unknown"}]
        )
    prefs = await _prefs(db, user.id)
    if "display_name" in body.model_fields_set:
        prefs.display_name = body.display_name or None
    if "avatar" in body.model_fields_set:
        prefs.avatar = body.avatar
    await db.commit()
    return ok(ProfileOut(display_name=prefs.display_name, avatar=prefs.avatar))


class PreferencesOut(BaseModel):
    notify_in_app: bool
    notify_email_security: bool
    language: str


class PreferencesIn(BaseModel):
    """Only the fields sent change (Settings centre, owner brief 2026-12-06)."""

    model_config = ConfigDict(strict=True, extra="forbid")
    notify_in_app: bool | None = None
    notify_email_security: bool | None = None
    language: Literal["en", "hi", "mr", "bn", "ta", "te", "gu"] | None = None


def _prefs_out(p: UserPreferences) -> PreferencesOut:
    return PreferencesOut(
        notify_in_app=p.notify_in_app,
        notify_email_security=p.notify_email_security,
        language=p.language,
    )


@router.get("/preferences", response_model=Envelope[PreferencesOut])
async def get_preferences(user: Me, db: DB) -> Envelope[PreferencesOut]:
    prefs = await _prefs(db, user.id)
    await db.commit()
    return ok(_prefs_out(prefs))


@router.patch(
    "/preferences",
    response_model=Envelope[PreferencesOut],
    dependencies=[Depends(RateLimit("writes"))],
)
async def update_preferences(
    body: PreferencesIn, user: Me, db: DB
) -> Envelope[PreferencesOut]:
    prefs = await _prefs(db, user.id)
    for field in body.model_fields_set:
        value = getattr(body, field)
        if value is not None:
            setattr(prefs, field, value)
    await db.commit()
    return ok(_prefs_out(prefs))
