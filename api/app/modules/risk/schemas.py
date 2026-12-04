"""The Assessment schema every analysis engine returns (API.md §2, PRD §9)."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

Classification = Literal[
    "critical", "high", "medium", "low", "no_known_threat", "unable_to_verify"
]  # fmt: skip
SourceType = Literal["provider", "deterministic", "heuristic", "ai_inference", "user_provided"]
Severity = Literal["info", "low", "medium", "high", "critical"]
ProviderStatus = Literal[
    "match", "no_match", "error", "timeout", "not_configured", "skipped_cached"
]
InputKind = Literal["url", "message", "screenshot", "qr", "call"]
ConfidenceLevel = Literal["low", "medium", "high"]


class Indicator(BaseModel):
    code: str
    title: str
    explanation: str
    severity: Severity
    source_type: SourceType


class Evidence(BaseModel):
    source_type: SourceType
    source_name: str
    finding: str
    detail: str | None = None
    observed_at: datetime


class ProviderResult(BaseModel):
    name: str
    status: ProviderStatus
    # True for reputation sources whose absence makes a URL "unable to verify".
    reputation: bool = Field(default=False, exclude=True)
    category: str | None = None
    checked_at: datetime | None = None
    cache_age_s: int | None = None


class Recommendation(BaseModel):
    priority: Literal[1, 2, 3]
    text: str
    link: str | None = None


class OfficialResource(BaseModel):
    code: str
    name: str
    value: str
    verified_on: str


class Confidence(BaseModel):
    level: ConfidenceLevel
    reasons: list[str]


class Subject(BaseModel):
    display: str
    normalized: str | None = None
    registrable_domain: str | None = None


class Assessment(BaseModel):
    id: str
    input_kind: InputKind
    context: str
    subject: Subject
    classification: Classification
    summary: str
    confidence: Confidence
    indicators: list[Indicator]
    evidence: list[Evidence]
    providers: list[ProviderResult]
    recommendations: list[Recommendation]
    limitations: list[str] = Field(min_length=1)
    official_resources: list[OfficialResource]
    demo: bool = False
    engine_version: str
    prompt_version: str | None = None
    analyzed_at: datetime
