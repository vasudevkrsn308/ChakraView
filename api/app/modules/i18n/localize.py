"""Translate a finished Assessment into the visitor's language (Accept-Language).

The engines write English. Instead of threading a language through every rule, this module
translates the finished result once: fixed sentences by exact match, sentences that carry details
(website names, counts) by pattern, and the one-line summary is rebuilt in the target language
from the classification and the top warning signs. Anything without a translation stays in
English rather than disappearing (tested: the evaluation inputs leave no English behind).
"""

import re
from collections.abc import Callable
from types import ModuleType
from typing import Literal

from starlette.requests import Request

from app.modules.i18n import bn, gu, hi, mr, ta, te
from app.modules.risk.schemas import Assessment, Indicator

Lang = Literal["en", "hi", "mr", "bn", "ta", "te", "gu"]
SUPPORTED: tuple[Lang, ...] = ("en", "hi", "mr", "bn", "ta", "te", "gu")


def request_lang(request: Request) -> Lang:
    """The first supported language in Accept-Language (the web sends a single code)."""
    header = request.headers.get("accept-language", "")
    for part in header.split(","):
        code = part.split(";")[0].strip().lower().split("-")[0]
        for lang in SUPPORTED:
            if code == lang:
                return lang
    return "en"


class _Translator:
    def __init__(
        self, exact: dict[str, str], patterns: list[tuple[str, str]], words: dict[str, str]
    ) -> None:
        self.exact = exact
        self.words = words
        self.patterns: list[tuple[re.Pattern[str], str]] = []
        for en, target in patterns:
            # "{name}" placeholders become named groups; everything else is literal.
            parts = re.split(r"(\{\w+\})", en)
            rx = "".join(
                f"(?P<{p[1:-1]}>.+?)" if re.fullmatch(r"\{\w+\}", p) else re.escape(p)
                for p in parts
            )
            self.patterns.append((re.compile(f"^{rx}$", re.S), target))

    def __call__(self, text: str) -> str:
        if text in self.exact:
            return self.exact[text]
        for rx, target in self.patterns:
            m = rx.match(text)
            if m:
                values = {k: self.words.get(v, v) for k, v in m.groupdict().items()}
                return target.format(**values)
        return text


_CATALOGUES: dict[Lang, ModuleType] = {"hi": hi, "mr": mr, "bn": bn, "ta": ta, "te": te, "gu": gu}
_TRANSLATORS: dict[Lang, Callable[[str], str]] = {
    lang: _Translator(m.EXACT, m.PATTERNS, m.WORDS) for lang, m in _CATALOGUES.items()
}


def _signs(indicators: list[Indicator], tr: Callable[[str], str], joiner: str, n: int) -> str:
    order = ("info", "low", "medium", "high", "critical")
    top = sorted(indicators, key=lambda i: order.index(i.severity), reverse=True)[:n]
    return joiner.join(tr(i.title) for i in top)


def translate(text: str, lang: Lang) -> str:
    """One sentence (e.g. an error message) in the given language; unchanged if unknown."""
    tr = _TRANSLATORS.get(lang)
    return tr(text) if tr else text


def localize(a: Assessment, lang: Lang) -> Assessment:
    tr = _TRANSLATORS.get(lang)
    if tr is None:
        return a
    out = a.model_copy(deep=True)
    for ind in out.indicators:
        ind.title = tr(ind.title)
        ind.explanation = tr(ind.explanation)
    for ev in out.evidence:
        ev.source_name = tr(ev.source_name)
        ev.finding = tr(ev.finding)
    for rec in out.recommendations:
        rec.text = tr(rec.text)
    out.limitations = [tr(x) for x in out.limitations]
    out.confidence.reasons = [tr(x) for x in out.confidence.reasons]
    for res in out.official_resources:
        res.name = tr(res.name)
    out.subject.display = tr(out.subject.display)
    cat = _CATALOGUES[lang]
    out.summary = cat.summary(
        out, _signs(a.indicators, tr, cat.JOIN, 2), _signs(a.indicators, tr, "", 1)
    )
    return out
