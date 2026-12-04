"""Threat-intelligence provider interface (ARCHITECTURE.md §4.1 step 4).

Each provider reports an honest status. An adapter that has no credentials, or whose live
integration has not been built and verified yet, reports "not_configured", never a result.
"""

from typing import Protocol

from app.core.config import get_settings
from app.modules.risk.schemas import ProviderResult
from app.modules.urls.normalize import NormalizedUrl


class UrlReputationProvider(Protocol):
    name: str

    async def lookup(self, url: NormalizedUrl) -> ProviderResult: ...


class _PendingIntegration:
    """Placeholder until the real adapter is implemented against the provider's docs (Rule 7)."""

    def __init__(self, name: str) -> None:
        self.name = name

    async def lookup(self, url: NormalizedUrl) -> ProviderResult:
        return ProviderResult(name=self.name, status="not_configured", reputation=True)


def url_providers() -> list[UrlReputationProvider]:
    # Keys may already be present; the live adapters land in TASKS.md 7.3.
    _ = get_settings()
    return [_PendingIntegration("Google Safe Browsing"), _PendingIntegration("URLhaus")]
