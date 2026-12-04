"""Deterministic and heuristic URL checks (ARCHITECTURE.md §4.1 step 3). No network access."""

import unicodedata
from datetime import datetime

from app.modules.risk.schemas import Evidence, Indicator, Severity, SourceType
from app.modules.urls.brands import BRANDS, SENSITIVE_WORDS, SUSPICIOUS_TLDS, URL_SHORTENERS
from app.modules.urls.normalize import NormalizedUrl

URL_CHECK = "Web address check"


def _levenshtein(a: str, b: str) -> int:
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


_DIGIT_SWAPS = str.maketrans({"0": "o", "1": "l", "3": "e", "5": "s", "4": "a", "7": "t", "8": "b"})


def _official_domains() -> set[str]:
    return {d for domains in BRANDS.values() for d in domains}


def _scripts(text: str) -> set[str]:
    scripts: set[str] = set()
    for ch in text:
        if ch.isalpha():
            name = unicodedata.name(ch, "")
            scripts.add(name.split(" ")[0] if name else "UNKNOWN")
    return scripts


class _Collector:
    def __init__(self, now: datetime) -> None:
        self.now = now
        self.indicators: list[Indicator] = []
        self.evidence: list[Evidence] = []

    def add(
        self,
        code: str,
        severity: Severity,
        title: str,
        explanation: str,
        detail: str | None = None,
        source_type: SourceType = "deterministic",
    ) -> None:
        self.indicators.append(
            Indicator(
                code=code,
                title=title,
                explanation=explanation,
                severity=severity,
                source_type=source_type,
            )
        )
        self.evidence.append(
            Evidence(
                source_type=source_type,
                source_name=URL_CHECK,
                finding=title,
                detail=detail,
                observed_at=self.now,
            )
        )


def check_url(url: NormalizedUrl, now: datetime) -> tuple[list[Indicator], list[Evidence]]:
    c = _Collector(now)
    reg = url.registrable_domain or ""
    official = _official_domains()
    is_official = any(reg == d or url.host == d or url.host.endswith("." + d) for d in official)

    if url.is_ip:
        c.add(
            "IP_ADDRESS_HOST",
            "high",
            "Uses a bare number address instead of a website name",
            "Real banks, shops and government sites use names, not raw IP addresses.",
            detail=f"host={url.host}",
        )

    if url.has_userinfo:
        c.add(
            "USERINFO_TRICK",
            "high",
            "Hides the real website behind an '@'",
            "Everything before '@' is ignored by your browser. Scammers use it to show a trusted "
            "name while sending you somewhere else.",
            detail=f"real host={url.host}",
        )

    if "xn--" in url.host and not url.is_ip:
        scripts = _scripts(url.host_unicode)
        if "LATIN" in scripts and len(scripts) > 1:
            c.add(
                "MIXED_SCRIPT_HOST",
                "high",
                "Mixes letters from different alphabets",
                "Some letters look identical but come from another alphabet, a classic way to "
                "imitate a real website name.",
                detail=f"shown as {url.host_unicode} · actual {url.host}",
            )
        else:
            c.add(
                "INTERNATIONAL_HOST",
                "low",
                "Uses non-English characters in the website name",
                "This is legitimate for many sites, but can also be used to imitate "
                "familiar names.",
                detail=f"shown as {url.host_unicode} · actual {url.host}",
                source_type="heuristic",
            )

    if not is_official and not url.is_ip:
        haystack = f"{url.subdomain}.{url.path}".lower().replace("-", "").replace("_", "")
        reg_label = reg.split(".")[0]
        for brand, domains in BRANDS.items():
            if brand in haystack and brand not in reg_label:
                c.add(
                    "BRAND_NAME_ELSEWHERE",
                    "high",
                    f"Mentions “{brand.upper()}” but isn't its official website",
                    f"The address contains “{brand}”, but the real website is {reg}. "
                    f"{brand.upper()}'s official sites include {', '.join(domains[:2])}.",
                    detail=f"registrable domain={reg}",
                )
                break
        else:
            base = reg_label.translate(_DIGIT_SWAPS).replace("-", "")
            # Letter pairs that read as one letter at a glance: rn→m, vv→w, cl→d.
            variants = {base, base.replace("rn", "m").replace("vv", "w").replace("cl", "d")}
            for brand, domains in BRANDS.items():
                for d in domains:
                    target = d.split(".")[0]
                    if len(target) < 4 or reg_label == target:
                        continue
                    limit = 1 if len(target) < 8 else 2
                    close = any(v == target or _levenshtein(v, target) <= limit for v in variants)
                    contains = target in base and base != target
                    if close or contains:
                        c.add(
                            "LOOKALIKE_DOMAIN",
                            "high",
                            f"Looks like {d} but isn't",
                            f"“{reg}” is spelled to resemble {brand.upper()}'s real website "
                            f"({d}). Look-alike names are a common phishing trick.",
                            detail=f"registrable domain={reg} · resembles={d}",
                        )
                        break
                else:
                    continue
                break

    if url.host in URL_SHORTENERS or reg in URL_SHORTENERS:
        c.add(
            "LINK_SHORTENER",
            "medium",
            "Shortened link hides the real destination",
            "Link shorteners are used legitimately, but they also hide where you'll really end "
            "up. We can't see the final website from the short link alone.",
            detail=f"shortener={reg}",
            source_type="heuristic",
        )

    if url.suffix.split(".")[-1] in SUSPICIOUS_TLDS:
        c.add(
            "RISKY_TLD",
            "low",
            f"Uses a “.{url.suffix}” ending that scammers often register",
            "Many legitimate sites use it too, so on its own this is only a weak warning sign.",
            detail=f"suffix=.{url.suffix}",
            source_type="heuristic",
        )

    if url.subdomain.count(".") >= 3:
        c.add(
            "MANY_SUBDOMAINS",
            "low",
            "Unusually long chain of names before the real website",
            "Long chains are sometimes used to push the real website name out of view on phones.",
            detail=f"subdomain={url.subdomain}",
            source_type="heuristic",
        )

    words = [
        w for w in SENSITIVE_WORDS if w in f"{url.subdomain}.{reg}.{url.path}?{url.query}".lower()
    ]
    if words and not is_official:
        c.add(
            "SENSITIVE_WORDS",
            "low",
            "Uses words that pressure you to log in or verify",
            "Words like " + ", ".join(f"“{w}”" for w in words[:4]) + " are common in phishing "
            "links that ask for your details.",
            source_type="heuristic",
        )

    if url.scheme == "http":
        c.add(
            "NOT_ENCRYPTED",
            "low",
            "Not a secure (https) address",
            "Anything you type on an http page can be read in transit. Never enter passwords, "
            "OTPs or card details on it.",
            source_type="deterministic",
        )

    if url.port is not None:
        c.add(
            "UNUSUAL_PORT",
            "low",
            "Uses an unusual network port",
            "Normal websites rarely need a port number in the address.",
            detail=f"port={url.port}",
            source_type="heuristic",
        )

    if len(url.normalized) > 200:
        c.add(
            "VERY_LONG_URL",
            "low",
            "Very long, hard-to-read address",
            "Long addresses can hide where a link really goes.",
            source_type="heuristic",
        )

    return c.indicators, c.evidence
