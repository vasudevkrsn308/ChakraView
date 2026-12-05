"""POST /api/v1/urls/analyze (API.md §3)."""

from typing import Annotated

from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_session
from app.core.errors import AppError
from app.core.ratelimit import RateLimit
from app.core.responses import Envelope, ok
from app.modules.auth.deps import optional_user
from app.modules.auth.sessions import CurrentUser
from app.modules.i18n.localize import localize, request_lang
from app.modules.reports.service import record_scan
from app.modules.risk.schemas import Assessment
from app.modules.urls.normalize import InvalidUrlError
from app.modules.urls.service import URL_ENGINE_VERSION, UrlContext, analyze_url

router = APIRouter(prefix="/urls", tags=["urls"])


class AnalyzeUrlIn(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid", str_strip_whitespace=True)
    url: str = Field(min_length=1, max_length=2048)
    context: UrlContext = "link"


@router.post(
    "/analyze",
    response_model=Envelope[Assessment],
    dependencies=[Depends(RateLimit("urls.analyze"))],
)
async def analyze(
    request: Request,
    body: AnalyzeUrlIn,
    db: Annotated[AsyncSession, Depends(get_session)],
    user: Annotated[CurrentUser | None, Depends(optional_user)],
) -> Envelope[Assessment]:
    try:
        result = await analyze_url(body.url, body.context)
    except InvalidUrlError as exc:
        raise AppError(
            "VALIDATION_ERROR", 422, exc.message, fields=[{"field": "url", "issue": exc.issue}]
        ) from exc
    # Findings in the visitor's language; the saved history label matches what they saw.
    result = localize(result, request_lang(request))
    if user:
        await record_scan(db, user, result)
    return ok(result, engine_version=URL_ENGINE_VERSION)
