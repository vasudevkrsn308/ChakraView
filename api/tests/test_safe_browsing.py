"""Google Safe Browsing adapter, against recorded API responses (no network)."""

import json
from typing import Any

import httpx
import pytest

from app.modules.risk.engine import assess
from app.modules.urls.normalize import normalize_url
from app.providers.intel.safe_browsing import ENDPOINT, SafeBrowsingProvider

KEY = "test-key-not-real"
PHISH = "http://testsafebrowsing.appspot.com/s/phishing.html"


def provider(handler: Any) -> tuple[SafeBrowsingProvider, list[httpx.Request]]:
    seen: list[httpx.Request] = []

    def wrapped(request: httpx.Request) -> httpx.Response:
        seen.append(request)
        return handler(request)

    client = httpx.AsyncClient(transport=httpx.MockTransport(wrapped))
    return SafeBrowsingProvider(KEY, client=client), seen


def match_response(threat: str, url: str) -> httpx.Response:
    return httpx.Response(
        200,
        json={
            "matches": [
                {
                    "threatType": threat,
                    "platformType": "ANY_PLATFORM",
                    "threatEntryType": "URL",
                    "threat": {"url": url},
                    "cacheDuration": "300s",
                }
            ]
        },
    )


@pytest.mark.asyncio
async def test_phishing_match_is_critical_and_cached() -> None:
    url = normalize_url(PHISH)
    p, seen = provider(lambda r: match_response("SOCIAL_ENGINEERING", url.normalized))

    first = await p.lookup(url)
    assert first.status == "match" and first.category == "phishing"
    # Key only in the header; the request carries just the URL being checked.
    req = seen[0]
    assert str(req.url) == ENDPOINT and req.headers["x-goog-api-key"] == KEY
    body = json.loads(req.content)
    assert body["threatInfo"]["threatEntries"] == [{"url": url.normalized}]

    again = await p.lookup(url)  # served from cache, per Google's caching rules
    assert again.status == "match" and again.category == "phishing" and len(seen) == 1

    result = assess([], [first], requires_reputation=True)
    assert result.classification == "critical"


@pytest.mark.asyncio
async def test_no_match_counts_as_a_real_answer() -> None:
    p, _ = provider(lambda r: httpx.Response(200, json={}))
    r = await p.lookup(normalize_url("https://example.org/"))
    assert r.status == "no_match" and r.checked_at is not None


@pytest.mark.asyncio
async def test_api_error_is_disclosed_not_hidden() -> None:
    p, _ = provider(lambda r: httpx.Response(403, json={"error": {"code": 403}}))
    r = await p.lookup(normalize_url("https://example.net/x"))
    assert r.status == "error"


@pytest.mark.asyncio
async def test_unwanted_software_is_not_upgraded_to_phishing() -> None:
    url = normalize_url("http://example.com/tool.exe")
    p, _ = provider(lambda r: match_response("UNWANTED_SOFTWARE", url.normalized))
    r = await p.lookup(url)
    assert r.category == "unwanted software"
    assert assess([], [r], requires_reputation=True).classification == "high"
