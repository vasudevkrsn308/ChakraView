"""/api/v1/learning/progress (API.md §3)."""

from datetime import datetime
from typing import Annotated, Literal

from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_session
from app.core.errors import AppError
from app.core.ratelimit import RateLimit
from app.core.responses import Envelope, ok
from app.modules.auth.deps import require_user
from app.modules.auth.sessions import CurrentUser
from app.modules.learning.models import LearningProgress

router = APIRouter(prefix="/learning", tags=["learning"])
DB = Annotated[AsyncSession, Depends(get_session)]
Me = Annotated[CurrentUser, Depends(require_user)]

# Must match web/src/content/lessons.ts slugs (validated so arbitrary ids can't be stored).
LESSON_IDS = frozenset(
    {
        "spot-a-phishing-message",
        "upi-receiving-vs-paying",
        "otp-pin-password",
        "fake-calls-digital-arrest",
    }
)


class ProgressOut(BaseModel):
    lesson_id: str
    status: str
    quiz_score: int | None
    updated_at: datetime


class ProgressIn(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    status: Literal["started", "completed"]
    quiz_score: int | None = Field(default=None, ge=0, le=100)


@router.get("/progress", response_model=Envelope[list[ProgressOut]])
async def get_progress(user: Me, db: DB) -> Envelope[list[ProgressOut]]:
    rows = (
        await db.execute(select(LearningProgress).where(LearningProgress.owner_id == user.id))
    ).scalars()
    return ok(
        [
            ProgressOut(
                lesson_id=r.lesson_id,
                status=r.status,
                quiz_score=r.quiz_score,
                updated_at=r.updated_at,
            )
            for r in rows
        ]
    )


@router.put(
    "/progress/{lesson_id}",
    response_model=Envelope[ProgressOut],
    dependencies=[Depends(RateLimit("writes"))],
)
async def put_progress(lesson_id: str, body: ProgressIn, user: Me, db: DB) -> Envelope[ProgressOut]:
    if lesson_id not in LESSON_IDS:
        raise AppError("NOT_FOUND", 404)
    stmt = insert(LearningProgress).values(
        owner_id=user.id, lesson_id=lesson_id, status=body.status, quiz_score=body.quiz_score
    )
    # Keep the best score; never downgrade "completed" to "started".
    stmt = stmt.on_conflict_do_update(
        index_elements=[LearningProgress.owner_id, LearningProgress.lesson_id],
        set_={
            "status": LearningProgress.status if body.status == "started" else stmt.excluded.status,
            "quiz_score": func.greatest(LearningProgress.quiz_score, stmt.excluded.quiz_score),
            "updated_at": stmt.excluded.updated_at,
        },
    ).returning(LearningProgress)
    row = (await db.execute(stmt)).scalar_one()
    await db.commit()
    return ok(
        ProgressOut(
            lesson_id=row.lesson_id,
            status=row.status,
            quiz_score=row.quiz_score,
            updated_at=row.updated_at,
        )
    )
