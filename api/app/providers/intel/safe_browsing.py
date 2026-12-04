"""Google Safe Browsing Lookup API v4 (threatMatches:find).

Docs: https://developers.google.com/safe-browsing/v4/lookup-api (checked 2026-12-05 via ctx7).
Only the normalized URL is sent, to Google's fixed host. The key goes in the x-goog-api-key
header, never the query string, so it can't end up in access logs. Matches are cached for the
cacheDuration Google returns (its caching rules); "no match" is not cached.
"""

import hashlib
import json
import re
from datetime import UTC, datetime
from typing import Any, cast

import httpx

from app.core import cache
from app.modules.risk.schemas import ProviderResult
from app.modules.urls.normalize import NormalizedUrl

ENDPOINT = "https://safebrowsing.googleapis.com/v4/threatMatches:find"
NAME = "Google Safe Browsing"
THREAT_TYPES = [
    "MALWARE",
    "SOCIAL_ENGINEERING",
    "UNWANTED_SOFTWARE",
    "POTENTIALLY_HARMFUL_APPLICATION",
]
# Category names the risk engine understands (phishing/malware => critical floor).
CATEGORY = {
    "SOCIAL_ENGINEERING": "phishing",
    "MALWARE": "malware",
    "UNWANTED_SOFTWARE": "unwanted software",
    "POTENTIALLY_HARMFUL_APPLICATION": "harmful app",
}
_DURATION_RE = re.compile(r"^(\d+)(?:\.\d+)?s$")
MAX_CACHE_S = 3600


def _cache_key(url: str) -> str:
    return "sb:" + hashlib.sha256(url.encode()).hexdigest()


def _ttl(raw: object) -> int:
    m = _DURATION_RE.match(raw) if isinstance(raw, str) else None
    return max(1, min(int(m.group(1)), MAX_CACHE_S)) if m else 300


class SafeBrowsingProvider:
    name = NAME

    def __init__(self, api_key: str, client: httpx.AsyncClient | None = None) -> None:
        self._key = api_key
        self._client = client

    async def lookup(self, url: NormalizedUrl) -> ProviderResult:
        now = datetime.now(UTC)
        key = _cache_key(url.normalized)
        cached = await cache.get_value(key)
        if cached:
            data = cast(dict[str, Any], json.loads(cached))
            age = int(now.timestamp() - float(data["at"]))
            return ProviderResult(
                name=NAME, status="match", reputation=True, category=str(data["category"]),
                checked_at=datetime.fromtimestamp(float(data["at"]), UTC), cache_age_s=age,
            )  # fmt: skip

        body = {
            "client": {"clientId": "chakraview", "clientVersion": "1.0.0"},
            "threatInfo": {
                "threatTypes": THREAT_TYPES,
                "platformTypes": ["ANY_PLATFORM"],
                "threatEntryTypes": ["URL"],
                "threatEntries": [{"url": url.normalized}],
            },
        }
        headers = {"x-goog-api-key": self._key}
        if self._client is not None:
            resp = await self._client.post(ENDPOINT, json=body, headers=headers)
        else:
            async with httpx.AsyncClient(timeout=3.0) as c:
                resp = await c.post(ENDPOINT, json=body, headers=headers)
        if resp.status_code != 200:
            return ProviderResult(name=NAME, status="error", reputation=True)

        payload = cast(dict[str, Any], resp.json())
        matches = cast(list[dict[str, Any]], payload.get("matches") or [])
        if not matches:
            return ProviderResult(name=NAME, status="no_match", reputation=True, checked_at=now)

        # Most serious first: phishing/malware outrank unwanted software.
        order = list(CATEGORY)
        best = min(
            matches,
            key=lambda m: (
                order.index(m.get("threatType", "")) if m.get("threatType") in order else 99
            ),
        )
        category = CATEGORY.get(str(best.get("threatType")), "harmful")
        await cache.set_value(
            key,
            json.dumps({"category": category, "at": now.timestamp()}),
            _ttl(best.get("cacheDuration")),
        )
        return ProviderResult(
            name=NAME, status="match", reputation=True, category=category, checked_at=now
        )
