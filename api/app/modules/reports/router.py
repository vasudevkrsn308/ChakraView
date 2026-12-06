"""/api/v1/scans and /api/v1/reports (API.md §3). Every query is scoped to the owner."""

import uuid
from datetime import datetime
from typing import Annotated, Any

from fastapi import APIRouter, Depends, Query, Response
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_session, rowcount
from app.core.errors import AppError
from app.core.ratelimit import RateLimit
from app.core.responses import Envelope, ok
from app.modules.auth.deps import require_user
from app.modules.auth.sessions import CurrentUser
from app.modules.reports.models import SavedReport, ScanRecord
from app.modules.reports.service import held_assessment

router = APIRouter(tags=["reports"])
DB = Annotated[AsyncSession, Depends(get_session)]
Me = Annotated[CurrentUser, Depends(require_user)]
Writes = [Depends(RateLimit("writes"))]


class ScanOut(BaseModel):
    id: str
    input_kind: str
    context: str
    classification: str
    confidence: str
    subject_label: str
    created_at: datetime
    report_id: str | None = None


class ReportSummary(BaseModel):
    id: str
    scan_id: str
    title: str
    classification: str
    input_kind: str
    created_at: datetime


class ReportOut(ReportSummary):
    assessment: dict[str, Any]


class SaveReportIn(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid", str_strip_whitespace=True)
    scan_id: uuid.UUID = Field(strict=False)  # JSON has no UUID type; the string is still validated
    title: str | None = Field(default=None, max_length=120)


@router.get("/scans", response_model=Envelope[list[ScanOut]])
async def list_scans(
    user: Me, db: DB, limit: Annotated[int, Query(ge=1, le=100)] = 20
) -> Envelope[list[ScanOut]]:
    rows = (
        await db.execute(
            select(ScanRecord, SavedReport.id)
            .outerjoin(SavedReport, SavedReport.scan_record_id == ScanRecord.id)
            .where(ScanRecord.owner_id == user.id)
            .order_by(ScanRecord.created_at.desc())
            .limit(limit)
        )
    ).all()
    return ok(
        [
            ScanOut(
                id=str(s.id),
                input_kind=s.input_kind,
                context=s.context,
                classification=s.classification,
                confidence=s.confidence,
                subject_label=s.subject_label,
                created_at=s.created_at,
                report_id=str(rid) if rid else None,
            )
            for s, rid in rows
        ]
    )


class ClearedOut(BaseModel):
    deleted: int


@router.delete("/scans", response_model=Envelope[ClearedOut], dependencies=Writes)
async def clear_history(user: Me, db: DB) -> Envelope[ClearedOut]:
    """Privacy control: erase the caller's check history. Checks kept as saved reports stay."""
    saved = select(SavedReport.scan_record_id).where(SavedReport.owner_id == user.id)
    result = await db.execute(
        delete(ScanRecord).where(ScanRecord.owner_id == user.id, ScanRecord.id.not_in(saved))
    )
    await db.commit()
    return ok(ClearedOut(deleted=rowcount(result)))


@router.delete("/scans/{scan_id}", status_code=204, dependencies=Writes)
async def delete_scan(scan_id: uuid.UUID, user: Me, db: DB) -> Response:
    result = await db.execute(
        delete(ScanRecord).where(ScanRecord.id == scan_id, ScanRecord.owner_id == user.id)
    )
    if not rowcount(result):
        raise AppError("NOT_FOUND", 404)
    await db.commit()
    return Response(status_code=204)


@router.post(
    "/reports", status_code=201, response_model=Envelope[ReportSummary], dependencies=Writes
)
async def save_report(body: SaveReportIn, user: Me, db: DB) -> Envelope[ReportSummary]:
    scan = (
        await db.execute(
            select(ScanRecord).where(ScanRecord.id == body.scan_id, ScanRecord.owner_id == user.id)
        )
    ).scalar_one_or_none()
    if scan is None:
        raise AppError("NOT_FOUND", 404)
    existing = (
        await db.execute(select(SavedReport).where(SavedReport.scan_record_id == scan.id))
    ).scalar_one_or_none()
    if existing is None:
        assessment = await held_assessment(user.id, scan.id)
        if assessment is None:
            raise AppError(
                "CONFLICT",
                409,
                "This result is too old to save. Run the check again, then save it.",
            )
        existing = SavedReport(
            owner_id=user.id,
            scan_record_id=scan.id,
            title=(body.title or f"{scan.subject_label}")[:120],
            assessment=assessment,
        )
        db.add(existing)
        await db.commit()
        await db.refresh(existing)
    return ok(
        ReportSummary(
            id=str(existing.id),
            scan_id=str(scan.id),
            title=existing.title,
            classification=scan.classification,
            input_kind=scan.input_kind,
            created_at=existing.created_at,
        )
    )


@router.get("/reports", response_model=Envelope[list[ReportSummary]])
async def list_reports(user: Me, db: DB) -> Envelope[list[ReportSummary]]:
    rows = (
        await db.execute(
            select(SavedReport, ScanRecord)
            .join(ScanRecord, ScanRecord.id == SavedReport.scan_record_id)
            .where(SavedReport.owner_id == user.id)
            .order_by(SavedReport.created_at.desc())
            .limit(100)
        )
    ).all()
    return ok(
        [
            ReportSummary(
                id=str(r.id),
                scan_id=str(s.id),
                title=r.title,
                classification=s.classification,
                input_kind=s.input_kind,
                created_at=r.created_at,
            )
            for r, s in rows
        ]
    )


@router.get("/reports/{report_id}", response_model=Envelope[ReportOut])
async def get_report(report_id: uuid.UUID, user: Me, db: DB) -> Envelope[ReportOut]:
    row = (
        await db.execute(
            select(SavedReport, ScanRecord)
            .join(ScanRecord, ScanRecord.id == SavedReport.scan_record_id)
            .where(SavedReport.id == report_id, SavedReport.owner_id == user.id)
        )
    ).first()
    if row is None:
        raise AppError("NOT_FOUND", 404)  # also for other users' reports: no existence leak
    r, s = row.tuple()
    return ok(
        ReportOut(
            id=str(r.id),
            scan_id=str(s.id),
            title=r.title,
            classification=s.classification,
            input_kind=s.input_kind,
            created_at=r.created_at,
            assessment=r.assessment,
        )
    )


@router.delete("/reports/{report_id}", status_code=204, dependencies=Writes)
async def delete_report(report_id: uuid.UUID, user: Me, db: DB) -> Response:
    result = await db.execute(
        delete(SavedReport).where(SavedReport.id == report_id, SavedReport.owner_id == user.id)
    )
    if not rowcount(result):
        raise AppError("NOT_FOUND", 404)
    await db.commit()
    return Response(status_code=204)
