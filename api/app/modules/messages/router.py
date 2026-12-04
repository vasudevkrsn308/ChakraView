"""POST /api/v1/messages/analyze (API.md §3)."""

from typing import Self

from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.core.ratelimit import RateLimit
from app.core.responses import Envelope, ok
from app.modules.messages.service import (
    MSG_ENGINE_VERSION,
    CallDescription,
    MessageContext,
    analyze_message,
)  # fmt: skip
from app.modules.risk.schemas import Assessment

router = APIRouter(prefix="/messages", tags=["messages"])


class AnalyzeMessageIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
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
async def analyze(body: AnalyzeMessageIn) -> Envelope[Assessment]:
    result = await analyze_message(body.context, body.text, body.call)
    return ok(result, engine_version=MSG_ENGINE_VERSION)
