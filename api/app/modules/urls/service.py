"""Unified URL analysis (ARCHITECTURE.md §4.1). Used by link, payment, shopping, QR and
website-reputation checks; contexts only change wording and recommendations."""

import asyncio
from datetime import UTC, datetime
from typing import Literal

from app.core.ids import uuid7
from app.modules.risk.engine import ENGINE_VERSION, assess
from app.modules.risk.official import ALL as OFFICIAL
from app.modules.risk.schemas import (
    Assessment,
    Classification,
    Evidence,
    Indicator,
    ProviderResult,
    Recommendation,
    Subject,
)  # fmt: skip
from app.modules.urls.heuristics import check_url
from app.modules.urls.normalize import NormalizedUrl, normalize_url
from app.providers.intel.base import url_providers

UrlContext = Literal["link", "payment", "shopping", "qr", "website_reputation"]
PROVIDER_TIMEOUT_S = 3.0
URL_ENGINE_VERSION = f"url-1.0.0+{ENGINE_VERSION}"


async def _lookup_all(url: NormalizedUrl) -> list[ProviderResult]:
    async def one(p: object) -> ProviderResult:
        name = getattr(p, "name", "provider")
        try:
            return await asyncio.wait_for(p.lookup(url), PROVIDER_TIMEOUT_S)  # type: ignore[attr-defined]
        except TimeoutError:
            return ProviderResult(name=name, status="timeout", reputation=True)
        except Exception:
            return ProviderResult(name=name, status="error", reputation=True)

    return list(await asyncio.gather(*(one(p) for p in url_providers())))


def _summary(cls: Classification, url: NormalizedUrl, indicators: list[Indicator]) -> str:
    top = max(
        indicators,
        key=lambda i: ("info", "low", "medium", "high", "critical").index(i.severity),
        default=None,
    )
    site = url.registrable_domain or url.host
    match cls:
        case "critical":
            return f"This link shows strong signs of a scam ({top.title.lower() if top else 'see below'}). Don't open it or enter any details."
        case "high":
            return f"This link has serious warning signs: {top.title.lower() if top else 'see below'}. Treat it as a likely scam."
        case "medium":
            return "This link has some warning signs. Be careful, and check with the sender another way before using it."
        case "low":
            return f"We found minor warning signs for {site}, but our checks are incomplete. Stay cautious."
        case "unable_to_verify":
            return (
                f"We couldn't check {site} against any threat lists right now, and its address "
                "showed no obvious tricks. That is not the same as being safe."
            )
        case _:
            return f"Our checks didn't find known problems with {site}. That isn't a guarantee it is safe."


def _recommendations(cls: Classification, context: UrlContext) -> list[Recommendation]:
    risky = cls in ("critical", "high", "medium")
    recs: list[Recommendation] = []
    if risky:
        recs.append(
            Recommendation(
                priority=1,
                text="Don't open this link, and don't enter passwords, OTPs, PINs or card details on it.",
            )
        )
        recs.append(
            Recommendation(
                priority=2,
                text="If you already entered details or paid, call your bank using the number on your card or official app, then call 1930.",
                link="/help",
            )
        )
        recs.append(
            Recommendation(
                priority=3,
                text="Report the message it came in and delete it. Warn the person if it came from someone you know.",
            )
        )
    else:
        recs.append(
            Recommendation(
                priority=1,
                text="If you weren't expecting this link, confirm with the sender another way (call them) before using it.",
            )
        )
        recs.append(
            Recommendation(
                priority=2,
                text="Type well-known website addresses yourself instead of following links.",
            )
        )
    if context == "payment":
        recs.insert(
            0,
            Recommendation(
                priority=1,
                text="Pay only inside your bank or UPI app. You never need to enter your UPI PIN to receive money.",
            ),
        )
    elif context == "shopping":
        recs.append(
            Recommendation(
                priority=3,
                text="Prefer cash on delivery or a well-known marketplace if you're unsure about a shop.",
            )
        )
    elif context == "qr":
        recs.append(
            Recommendation(
                priority=3,
                text="Scanning a QR code to receive money is always a scam. QR codes are only for paying.",
            )
        )
    return recs[:4]


async def analyze_url(raw: str, context: UrlContext = "link") -> Assessment:
    url = normalize_url(raw)
    now = datetime.now(UTC)
    indicators, evidence = check_url(url, now)
    providers = await _lookup_all(url)

    for p in providers:
        if p.status == "match":
            indicators.append(
                Indicator(
                    code="PROVIDER_MATCH",
                    title=f"Listed by {p.name}",
                    explanation=f"{p.name} reports this address as {p.category or 'harmful'}.",
                    severity="critical",
                    source_type="provider",
                )
            )
            evidence.insert(
                0,
                Evidence(
                    source_type="provider",
                    source_name=p.name,
                    finding=f"Reported as {p.category or 'harmful'}",
                    observed_at=p.checked_at or now,
                ),
            )
        elif p.status == "no_match":
            evidence.append(
                Evidence(
                    source_type="provider",
                    source_name=p.name,
                    finding="Not on this threat list",
                    observed_at=p.checked_at or now,
                )
            )

    result = assess(indicators, providers, requires_reputation=True)
    limitations = [*url.transformations, *result.limitations]
    limitations.append(
        "We don't open the website itself, so we can't see what the page shows or where it redirects."
    )

    return Assessment(
        id=str(uuid7()),
        input_kind="qr" if context == "qr" else "url",
        context=context,
        subject=Subject(
            display=url.original[:300],
            normalized=url.normalized[:2048],
            registrable_domain=url.registrable_domain,
        ),
        classification=result.classification,
        summary=_summary(result.classification, url, indicators),
        confidence=result.confidence,
        indicators=indicators,
        evidence=evidence,
        providers=providers,
        recommendations=_recommendations(result.classification, context),
        limitations=limitations,
        official_resources=list(OFFICIAL) if result.classification in ("critical", "high") else [],
        engine_version=URL_ENGINE_VERSION,
        analyzed_at=now,
    )
