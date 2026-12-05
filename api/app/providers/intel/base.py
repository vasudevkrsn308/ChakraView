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
    from app.providers.intel.safe_browsing import SafeBrowsingProvider

    s = get_settings()
    sb_key = s.safe_browsing_api_key.get_secret_value()
    safe_browsing: UrlReputationProvider = (
        SafeBrowsingProvider(sb_key) if sb_key else _PendingIntegration("Google Safe Browsing")
    )
    from app.providers.intel.urlhaus import UrlhausProvider

    uh_key = s.urlhaus_auth_key.get_secret_value()
    urlhaus: UrlReputationProvider = (
        UrlhausProvider(uh_key) if uh_key else _PendingIntegration("URLhaus")
    )
    return [safe_browsing, urlhaus]
