"""URLhaus adapter, against responses recorded from the live API on 2026-12-05 (no network)."""

from typing import Any

import httpx

from app.modules.risk.engine import assess
from app.modules.urls.normalize import normalize_url
from app.providers.intel.urlhaus import ENDPOINT, UrlhausProvider

KEY = "test-key-not-real"


def provider(handler: Any) -> tuple[UrlhausProvider, list[httpx.Request]]:
    seen: list[httpx.Request] = []

    def wrapped(request: httpx.Request) -> httpx.Response:
        seen.append(request)
        return handler(request)

    return UrlhausProvider(
        KEY, client=httpx.AsyncClient(transport=httpx.MockTransport(wrapped))
    ), seen


LISTED = {
    "query_status": "ok",
    "url_status": "online",
    "threat": "malware_download",
    "tags": ["Mozi"],
    "date_added": "2026-12-04 20:33:31 UTC",
}


async def test_online_listing_is_critical_and_key_is_a_header() -> None:
    p, seen = provider(lambda r: httpx.Response(200, json=LISTED))
    url = normalize_url("http://198.51.100.7:47211/i")
    r = await p.lookup(url)
    assert r.status == "match" and r.category == "malware"
    assert str(seen[0].url) == ENDPOINT and seen[0].headers["Auth-Key"] == KEY
    assert seen[0].content.decode().startswith("url=")
    assert assess([], [r], requires_reputation=True).classification == "critical"


async def test_offline_listing_is_high_not_critical() -> None:
    p, _ = provider(lambda r: httpx.Response(200, json={**LISTED, "url_status": "offline"}))
    r = await p.lookup(normalize_url("http://198.51.100.8/x"))
    assert r.category == "previously malware"
    assert assess([], [r], requires_reputation=True).classification == "high"


async def test_no_results_is_a_real_answer() -> None:
    p, _ = provider(lambda r: httpx.Response(200, json={"query_status": "no_results"}))
    r = await p.lookup(normalize_url("https://www.wikipedia.org/"))
    assert r.status == "no_match"


async def test_bad_key_and_odd_answers_are_errors() -> None:
    p, _ = provider(lambda r: httpx.Response(401, json={"error": "Unauthorized"}))
    assert (await p.lookup(normalize_url("https://example.org/"))).status == "error"
    p, _ = provider(lambda r: httpx.Response(200, json={"query_status": "invalid_url"}))
    assert (await p.lookup(normalize_url("https://example.org/"))).status == "error"
