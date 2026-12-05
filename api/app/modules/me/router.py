"""/api/v1/me: dashboard overview, data export, account deletion (API.md §3)."""

from datetime import UTC, datetime, timedelta
from typing import Annotated, Any

from fastapi import APIRouter, Depends, Request, Response
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_session
from app.core.errors import AppError
from app.core.ratelimit import enforce
from app.core.responses import Envelope, ok
from app.modules.audit.service import record
from app.modules.auth.deps import require_user
from app.modules.auth.security import email_subject, verify_password_async
from app.modules.auth.sessions import CurrentUser, clear_session_cookie, client_ip
from app.modules.learning.models import LearningProgress
from app.modules.learning.router import LESSON_IDS
from app.modules.reports.models import SavedReport, ScanRecord
from app.modules.users.models import Session, User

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
