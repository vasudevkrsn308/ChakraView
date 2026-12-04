"""Success envelope helpers (API.md §1)."""

from typing import Any

from pydantic import BaseModel, Field

from app.core.request_context import get_request_id


class Meta(BaseModel):
    request_id: str
    next_cursor: str | None = None
    engine_version: str | None = None


class Envelope[T](BaseModel):
    data: T
    meta: Meta = Field(default_factory=lambda: Meta(request_id=get_request_id()))


def ok[T](data: T, **meta: Any) -> Envelope[T]:
    return Envelope[T](data=data, meta=Meta(request_id=get_request_id(), **meta))
