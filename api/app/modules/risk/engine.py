"""Risk engine: pure functions, no I/O (ARCHITECTURE.md §4.4).

Provider matches dominate. Otherwise indicators are scored with weights by how the evidence
was obtained, and the score maps to a classification. Confidence starts high and drops for
every gap (failed/unconfigured sources, AI-only evidence, truncated input). Never "safe".
"""

from dataclasses import dataclass, field

from app.modules.risk.schemas import (
    Classification,
    Confidence,
    ConfidenceLevel,
    Indicator,
    ProviderResult,
    Severity,
    SourceType,
)  # fmt: skip

ENGINE_VERSION = "risk-1.0.0"

SEVERITY_POINTS: dict[Severity, int] = {
    "info": 0,
    "low": 12,
    "medium": 30,
    "high": 55,
    "critical": 85,
}
SOURCE_WEIGHT: dict[SourceType, float] = {
    "provider": 1.0,
    "deterministic": 1.0,
    "heuristic": 0.7,
    "ai_inference": 0.5,
    "user_provided": 0.8,
}
THRESHOLDS: list[tuple[int, Classification]] = [
    (80, "critical"),
    (55, "high"),
    (28, "medium"),
    (10, "low"),
]
_ORDER: list[Classification] = ["no_known_threat", "low", "medium", "high", "critical"]
_LEVELS: list[ConfidenceLevel] = ["low", "medium", "high"]


@dataclass
class RiskResult:
    classification: Classification
    score: int
    confidence: Confidence
    limitations: list[str] = field(default_factory=lambda: list[str]())


def score_indicators(indicators: list[Indicator]) -> int:
    """Strongest signal counts fully; each further signal adds half its weight (diminishing)."""
    points = sorted(
        (SEVERITY_POINTS[i.severity] * SOURCE_WEIGHT[i.source_type] for i in indicators),
        reverse=True,
    )
    total = 0.0
    for n, p in enumerate(points):
        total += p if n == 0 else p * 0.5
    return min(100, round(total))


def _from_score(score: int) -> Classification:
    for threshold, cls in THRESHOLDS:
        if score >= threshold:
            return cls
    return "no_known_threat"


def assess(
    indicators: list[Indicator],
    providers: list[ProviderResult],
    *,
    requires_reputation: bool,
    rules_only: bool = False,
    truncated: bool = False,
) -> RiskResult:
    """Combine evidence into a classification + confidence.

    requires_reputation: for URLs, "nothing found" only means something if at least one
    reputation source actually answered; otherwise the honest answer is "unable to verify".
    rules_only: only built-in pattern rules judged this input (messages): "nothing found" is
    then less certain, because rules can miss new or unusual scams.
    """
    limitations: list[str] = []
    reasons: list[str] = []
    level = 2  # high

    matches = [p for p in providers if p.status == "match"]
    answered = [
        p for p in providers if p.reputation and p.status in ("match", "no_match", "skipped_cached")
    ]
    unavailable = [p for p in providers if p.status in ("error", "timeout", "not_configured")]

    for p in unavailable:
        what = {
            "error": "could not be reached",
            "timeout": "did not respond in time",
            "not_configured": "is not set up on this server yet",
        }[p.status]
        limitations.append(f"{p.name} {what}, so its results are not included.")
    if unavailable:
        level -= 1
        reasons.append("Some sources were unavailable.")

    score = score_indicators(indicators)
    cls = _from_score(score)

    if matches:
        malicious = any(
            (p.category or "").lower() in ("phishing", "malware", "social_engineering")
            for p in matches
        )
        floor: Classification = "critical" if malicious else "high"
        if _ORDER.index(floor) > _ORDER.index(cls):
            cls = floor
        level = 2
        reasons = ["A threat-intelligence source reported this as harmful."]
    elif requires_reputation and not answered:
        if cls == "no_known_threat":
            cls = "unable_to_verify"
        reasons.append("No reputation source could check this.")
        level = 0

    non_ai = [i for i in indicators if i.source_type != "ai_inference"]
    if indicators and not non_ai:
        level -= 1
        reasons.append("Only the AI interpretation found concerns.")
    if rules_only:
        limitations.append(
            "Only ChakraView's built-in scam-pattern rules checked this, "
            "and they can miss new tricks."
        )
        if cls in ("no_known_threat", "low"):
            level -= 1
            reasons.append("Built-in rules can miss new or unusual scams.")
    if truncated:
        level -= 1
        reasons.append("Only the first part of a long input was checked.")
        limitations.append(
            "The input was longer than our limit, so only the first part was checked."
        )

    if cls == "no_known_threat":
        limitations.append(
            "Not finding a known threat doesn't prove something is safe. "
            "New scams appear every day."
        )
    if not limitations:
        limitations.append(
            "Automated checks can be wrong. If in doubt, verify through an official channel."
        )

    level = max(0, min(2, level))
    return RiskResult(
        classification=cls,
        score=score,
        confidence=Confidence(level=_LEVELS[level], reasons=reasons),
        limitations=limitations,
    )
