"""POST /api/v1/urls/analyze (API.md §3)."""

from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict, Field

from app.core.errors import AppError
from app.core.ratelimit import RateLimit
from app.core.responses import Envelope, ok
from app.modules.risk.schemas import Assessment
from app.modules.urls.normalize import InvalidUrlError
from app.modules.urls.service import URL_ENGINE_VERSION, UrlContext, analyze_url

router = APIRouter(prefix="/urls", tags=["urls"])


class AnalyzeUrlIn(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    url: str = Field(min_length=1, max_length=2048)
    context: UrlContext = "link"


@router.post(
    "/analyze",
    response_model=Envelope[Assessment],
    dependencies=[Depends(RateLimit("urls.analyze"))],
)
async def analyze(body: AnalyzeUrlIn) -> Envelope[Assessment]:
    try:
        result = await analyze_url(body.url, body.context)
    except InvalidUrlError as exc:
        raise AppError(
            "VALIDATION_ERROR", 422, exc.message, fields=[{"field": "url", "issue": exc.issue}]
        ) from exc
    return ok(result, engine_version=URL_ENGINE_VERSION)
