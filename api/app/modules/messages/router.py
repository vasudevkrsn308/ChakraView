"""POST /api/v1/messages/analyze (API.md §3)."""

from typing import Annotated, Self

from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel, ConfigDict, Field, model_validator
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_session
from app.core.ratelimit import RateLimit
from app.core.responses import Envelope, ok
from app.modules.auth.deps import optional_user
from app.modules.auth.sessions import CurrentUser
from app.modules.i18n.localize import localize, request_lang
from app.modules.messages.service import (
    MSG_ENGINE_VERSION,
    CallDescription,
    MessageContext,
    analyze_message,
)  # fmt: skip
from app.modules.reports.service import record_scan
from app.modules.risk.schemas import Assessment

router = APIRouter(prefix="/messages", tags=["messages"])


class AnalyzeMessageIn(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    context: MessageContext
    text: str = Field(default="", max_length=20_000)  # analysed up to 5,000 chars
    call: CallDescription | None = None

    @model_validator(mode="after")
    def _shape(self) -> Self:
        if self.context == "call":
            if self.call is None:
                raise ValueError("call details are required when context is 'call'")
            if not (self.call.requests or self.call.pressure or self.call.description.strip()):
                raise ValueError("describe at least one thing the caller said or asked for")
        elif not self.text.strip():
            raise ValueError("text is required")
        return self


@router.post(
    "/analyze",
    response_model=Envelope[Assessment],
    dependencies=[Depends(RateLimit("messages.analyze"))],
)
async def analyze(
    request: Request,
    body: AnalyzeMessageIn,
    db: Annotated[AsyncSession, Depends(get_session)],
    user: Annotated[CurrentUser | None, Depends(optional_user)],
) -> Envelope[Assessment]:
    result = await analyze_message(body.context, body.text, body.call)
    # Findings in the visitor's language; the saved history label matches what they saw.
    result = localize(result, request_lang(request))
    if user:
        await record_scan(db, user, result)
    return ok(result, engine_version=MSG_ENGINE_VERSION)
