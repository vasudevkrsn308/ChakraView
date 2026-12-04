"""URL engine: normalisation, heuristics and honest classification (all fictional examples)."""

from datetime import UTC, datetime

import httpx
import pytest

from app.modules.urls.heuristics import check_url
from app.modules.urls.normalize import InvalidUrlError, normalize_url
from app.modules.urls.service import analyze_url

NOW = datetime(2026, 12, 4, tzinfo=UTC)


def codes(raw: str) -> set[str]:
    return {i.code for i in check_url(normalize_url(raw), NOW)[0]}


@pytest.mark.parametrize(
    ("raw", "issue"),
    [
        ("", "empty"),
        ("javascript:alert(1)", "unsafe_scheme"),
        ("data:text/html,hi", "unsafe_scheme"),
        ("ftp://example.com/file", "unsupported_scheme"),
        ("https://exa mple.com", "whitespace"),
        ("https://", "no_host"),
        ("https://localhost", "bad_host"),
        ("x" * 2050, "too_long"),
    ],
)
def test_invalid_inputs_are_rejected_with_reason(raw: str, issue: str) -> None:
    with pytest.raises(InvalidUrlError) as exc:
        normalize_url(raw)
    assert exc.value.issue == issue


def test_normalisation() -> None:
    u = normalize_url("WWW.Example.CO.IN/path?q=1#frag")
    assert u.normalized == "https://www.example.co.in/path?q=1"
    assert u.registrable_domain == "example.co.in"
    assert u.subdomain == "www"
    assert any("https://" in t for t in u.transformations)
    assert any("#" in t for t in u.transformations)
    assert normalize_url("https://example.com:443/").port is None
    assert normalize_url("http://example.com:8080/").port == 8080


def test_official_brand_sites_raise_no_brand_flags() -> None:
    for raw in ("https://www.onlinesbi.sbi/", "https://www.hdfcbank.com/", "https://paytm.com/"):
        assert not codes(raw) & {"BRAND_NAME_ELSEWHERE", "LOOKALIKE_DOMAIN", "SENSITIVE_WORDS"}


@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        ("https://sbi-kyc-update.example-alerts.test/login", "BRAND_NAME_ELSEWHERE"),
        ("https://hdfcbnak.com/", "LOOKALIKE_DOMAIN"),
        ("https://paytrn.in/", "LOOKALIKE_DOMAIN"),
        ("http://192.0.2.10/verify", "IP_ADDRESS_HOST"),
        ("https://www.hdfcbank.com@evil.example.test/", "USERINFO_TRICK"),
        ("https://bit.ly/3abcd", "LINK_SHORTENER"),
        ("https://free-gift.example.top/", "RISKY_TLD"),
        ("http://example.com/", "NOT_ENCRYPTED"),
        (
            "https://xn--pypal-4ve.com/",
            "MIXED_SCRIPT_HOST",
        ),  # "paypal" spelled with a Cyrillic a (U+0430)
    ],
)
def test_heuristics_flag_known_tricks(raw: str, expected: str) -> None:
    assert expected in codes(raw)


async def test_no_providers_and_clean_address_is_unable_to_verify_not_safe() -> None:
    a = await analyze_url("https://www.example.com/")
    assert a.classification == "unable_to_verify"
    assert a.confidence.level == "low"
    assert all(p.status == "not_configured" for p in a.providers)
    assert "safe" not in a.summary.lower().replace("not the same as being safe", "")
    assert any("not set up" in lim for lim in a.limitations)


async def test_phishing_style_link_is_high_or_critical() -> None:
    a = await analyze_url("http://sbi-kyc-update.example-alerts.top/verify-account")
    assert a.classification in ("high", "critical")
    assert a.official_resources and a.official_resources[0].value == "1930"
    assert a.recommendations[0].priority == 1


async def test_api_endpoint_returns_envelope_and_validation_errors(
    client: httpx.AsyncClient,
) -> None:
    r = await client.post("/api/v1/urls/analyze", json={"url": "hdfcbnak.com"})
    assert r.status_code == 200
    data = r.json()["data"]
    assert data["input_kind"] == "url"
    assert data["classification"] in ("high", "critical")
    assert "reputation" not in data["providers"][0]  # internal flag is never exposed

    r = await client.post("/api/v1/urls/analyze", json={"url": "javascript:alert(1)"})
    assert r.status_code == 422
    err = r.json()["error"]
    assert err["fields"] == [{"field": "url", "issue": "unsafe_scheme"}]
    assert "javascript" not in err["message"].lower()

    r = await client.post("/api/v1/urls/analyze", json={"url": "a.com", "extra": 1})
    assert r.status_code == 422


async def test_url_endpoint_is_rate_limited(client: httpx.AsyncClient) -> None:
    for _ in range(20):
        assert (
            await client.post("/api/v1/urls/analyze", json={"url": "example.com"})
        ).status_code == 200
    r = await client.post("/api/v1/urls/analyze", json={"url": "example.com"})
    assert r.status_code == 429
    assert int(r.headers["retry-after"]) > 0
