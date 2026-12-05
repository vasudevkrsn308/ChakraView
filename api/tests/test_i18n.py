"""Translated check results (app/modules/i18n): no English sentence may survive translation."""

import re

import pytest

from app.modules.i18n.localize import SUPPORTED, localize
from app.modules.messages.service import CallDescription, analyze_message
from app.modules.risk.schemas import Assessment
from app.modules.urls.service import analyze_url
from tests.test_message_engine import GENUINE, SCAMS

URLS = [
    "http://sbi-kyc-update.example-alerts.top/verify-account",
    "http://192.0.2.10/login",
    "https://paypal.com@evil.example.test/x",
    "https://bit.ly/3abcd",
    "https://www.wikipedia.org/",
    "http://xn--sb-0ba.example.test:8080/" + "a/" * 80,
    "https://amaz0n-sale.example.test/deal",
]

# A run of 3+ English words means a sentence slipped through (names like "Google Safe
# Browsing" or "URLhaus" are allowed).
ENGLISH = re.compile(r"\b(?!Google|Safe|Browsing)[A-Za-z']{3,}(?: [A-Za-z']{2,}){2,}")


def _texts(a: Assessment) -> list[str]:
    return [
        a.summary,
        *(t for i in a.indicators for t in (i.title, i.explanation)),
        *(e.finding for e in a.evidence),
        *(r.text for r in a.recommendations),
        *a.limitations,
        *a.confidence.reasons,
    ]


def _assert_translated(a: Assessment) -> None:
    for lang in SUPPORTED[1:]:
        out = localize(a, lang)
        leftovers = [t for t in _texts(out) if ENGLISH.search(t)]
        assert leftovers == [], (lang, leftovers)
        # Structure and verdict are untouched.
        assert out.classification == a.classification
        assert [i.code for i in out.indicators] == [i.code for i in a.indicators]


@pytest.mark.parametrize("url", URLS)
async def test_link_results_translate_fully(url: str) -> None:
    _assert_translated(await analyze_url(url))


@pytest.mark.parametrize(("context", "text"), [(s[0], s[1]) for s in [*SCAMS, *GENUINE]])
async def test_message_results_translate_fully(context: str, text: str) -> None:
    _assert_translated(await analyze_message(context, text))  # type: ignore[arg-type]


async def test_call_results_translate_fully() -> None:
    a = await analyze_message(
        "call",
        call=CallDescription(
            claimed_caller="police_or_government",
            requests=["payment", "video_call", "stay_on_call"],
            pressure=["arrest_or_legal_threat", "secrecy"],
            description="",
        ),
    )
    _assert_translated(a)


async def test_english_is_untouched() -> None:
    a = await analyze_url(URLS[0])
    assert localize(a, "en") is a


async def test_api_answers_in_hindi_when_asked() -> None:
    from tests.conftest import make_client

    async with make_client() as c:
        r = await c.post(
            "/api/v1/urls/analyze",
            json={"url": "http://sbi-kyc-update.example-alerts.top/verify-account"},
            headers={"Accept-Language": "hi"},
        )
        assert r.status_code == 200
        assert "चेतावनी" in r.json()["data"]["summary"]
        bad = await c.post(
            "/api/v1/urls/analyze",
            json={"url": "javascript:alert(1)"},
            headers={"Accept-Language": "hi"},
        )
        assert bad.status_code == 422
        assert (
            bad.json()["error"]["message"] == "यह वेब पता नहीं है। यह ऐसा लिंक है जिसे हम कभी नहीं खोलते।"
        )
        en = await c.post("/api/v1/urls/analyze", json={"url": "javascript:alert(1)"})
        assert en.json()["error"]["message"].startswith("That isn't a web address")


async def test_api_answers_in_marathi_when_asked() -> None:
    from tests.conftest import make_client

    async with make_client() as c:
        r = await c.post(
            "/api/v1/urls/analyze",
            json={"url": "http://sbi-kyc-update.example-alerts.top/verify-account"},
            headers={"Accept-Language": "mr-IN,mr;q=0.9,en;q=0.5"},
        )
        assert r.status_code == 200
        assert "चिन्हे" in r.json()["data"]["summary"]
        bad = await c.post(
            "/api/v1/urls/analyze",
            json={"url": "javascript:alert(1)"},
            headers={"Accept-Language": "mr"},
        )
        assert (
            bad.json()["error"]["message"]
            == "हा वेब पत्ता नाही. हा असा लिंक आहे जो आम्ही कधीच उघडत नाही."
        )


async def test_api_answers_in_bengali_when_asked() -> None:
    from tests.conftest import make_client

    async with make_client() as c:
        bad = await c.post(
            "/api/v1/urls/analyze",
            json={"url": "javascript:alert(1)"},
            headers={"Accept-Language": "bn-IN"},
        )
        assert bad.json()["error"]["message"] == "এটা ওয়েব ঠিকানা নয়। এটা এমন লিংক যা আমরা কখনো খুলি না।"


async def test_api_answers_in_tamil_when_asked() -> None:
    from tests.conftest import make_client

    async with make_client() as c:
        bad = await c.post(
            "/api/v1/urls/analyze",
            json={"url": "javascript:alert(1)"},
            headers={"Accept-Language": "ta-IN"},
        )
        assert (
            bad.json()["error"]["message"]
            == "இது இணைய முகவரி அல்ல. இது நாங்கள் ஒருபோதும் திறக்காத வகை லிங்க்."
        )


async def test_api_answers_in_telugu_when_asked() -> None:
    from tests.conftest import make_client

    async with make_client() as c:
        bad = await c.post(
            "/api/v1/urls/analyze",
            json={"url": "javascript:alert(1)"},
            headers={"Accept-Language": "te-IN"},
        )
        assert bad.json()["error"]["message"] == "ఇది వెబ్ చిరునామా కాదు. ఇది మేం ఎప్పుడూ తెరవని రకం లింక్."


async def test_api_answers_in_gujarati_when_asked() -> None:
    from tests.conftest import make_client

    async with make_client() as c:
        bad = await c.post(
            "/api/v1/urls/analyze",
            json={"url": "javascript:alert(1)"},
            headers={"Accept-Language": "gu-IN"},
        )
        assert bad.json()["error"]["message"] == "આ વેબ સરનામું નથી. આ એવી લિંક છે જે અમે ક્યારેય ખોલતા નથી."
