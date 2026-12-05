"""URLhaus (abuse.ch) URL lookup: POST https://urlhaus-api.abuse.ch/v1/url/ with an Auth-Key header.

Verified live 2026-12-05: a listed URL returns query_status "ok" with url_status
("online"/"offline") and threat (e.g. "malware_download"); an unlisted URL returns
"no_results"; no key returns 401. Only the normalized URL is sent, to abuse.ch's fixed host.
"""

from datetime import UTC, datetime
from typing import Any, cast

import httpx

from app.modules.risk.schemas import ProviderResult
from app.modules.urls.normalize import NormalizedUrl

ENDPOINT = "https://urlhaus-api.abuse.ch/v1/url/"
NAME = "URLhaus"


class UrlhausProvider:
    name = NAME

    def __init__(self, auth_key: str, client: httpx.AsyncClient | None = None) -> None:
        self._key = auth_key
        self._client = client

    async def lookup(self, url: NormalizedUrl) -> ProviderResult:
        now = datetime.now(UTC)
        data = {"url": url.normalized}
        headers = {"Auth-Key": self._key}
        if self._client is not None:
            resp = await self._client.post(ENDPOINT, data=data, headers=headers)
        else:
            async with httpx.AsyncClient(timeout=3.0) as c:
                resp = await c.post(ENDPOINT, data=data, headers=headers)
        if resp.status_code != 200:
            return ProviderResult(name=NAME, status="error", reputation=True)

        body = cast(dict[str, Any], resp.json())
        status = body.get("query_status")
        if status == "no_results":
            return ProviderResult(name=NAME, status="no_match", reputation=True, checked_at=now)
        if status != "ok":  # invalid_url, http_post_expected, ...
            return ProviderResult(name=NAME, status="error", reputation=True)

        # URLhaus lists malware-distribution URLs. An offline entry was malicious recently but
        # isn't serving now: still a strong warning, but not the "critical" floor.
        online = body.get("url_status") != "offline"
        category = "malware" if online else "previously malware"
        return ProviderResult(
            name=NAME, status="match", reputation=True, category=category, checked_at=now
        )
