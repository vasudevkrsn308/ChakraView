"""URL validation and normalisation (ARCHITECTURE.md §4.1 steps 1-2). No network access."""

import ipaddress
from dataclasses import dataclass, field
from functools import lru_cache
from urllib.parse import SplitResult, urlsplit, urlunsplit

import tldextract

MAX_URL_LENGTH = 2048
ALLOWED_SCHEMES = ("http", "https")


class InvalidUrlError(ValueError):
    def __init__(self, issue: str, message: str) -> None:
        self.issue = issue
        self.message = message
        super().__init__(issue)


@dataclass(frozen=True)
class NormalizedUrl:
    original: str
    normalized: str
    scheme: str
    host: str  # punycode (ASCII) form
    host_unicode: str
    port: int | None
    path: str
    query: str
    registrable_domain: str | None
    subdomain: str
    suffix: str
    is_ip: bool
    has_userinfo: bool
    transformations: list[str] = field(default_factory=lambda: list[str]())


@lru_cache(maxsize=1)
def _extractor() -> tldextract.TLDExtract:
    # Bundled Public Suffix List snapshot only: never fetch it at runtime.
    return tldextract.TLDExtract(suffix_list_urls=(), cache_dir=None)


def normalize_url(raw: str) -> NormalizedUrl:
    text = raw.strip()
    transformations: list[str] = []
    if not text:
        raise InvalidUrlError("empty", "Please paste a web address.")
    if len(text) > MAX_URL_LENGTH:
        raise InvalidUrlError("too_long", "That web address is too long to check.")
    if any(c.isspace() for c in text):
        raise InvalidUrlError("whitespace", "A web address can't contain spaces.")

    lowered = text.lower()
    if lowered.startswith(("javascript:", "data:", "file:", "vbscript:", "blob:")):
        raise InvalidUrlError(
            "unsafe_scheme", "That isn't a web address. It's a type of link we never open."
        )
    if "://" not in text:
        text = "https://" + text
        transformations.append("Added https:// because no scheme was given.")

    try:
        parts: SplitResult = urlsplit(text)
        port = parts.port
    except ValueError as exc:
        raise InvalidUrlError("malformed", "That doesn't look like a valid web address.") from exc

    scheme = parts.scheme.lower()
    if scheme not in ALLOWED_SCHEMES:
        raise InvalidUrlError(
            "unsupported_scheme", "Only http and https web addresses can be checked."
        )
    host_raw = (parts.hostname or "").rstrip(".")
    if not host_raw:
        raise InvalidUrlError("no_host", "That web address is missing a website name.")

    is_ip = False
    try:
        ipaddress.ip_address(host_raw.strip("[]"))
        is_ip = True
        host = host_unicode = host_raw.strip("[]")
    except ValueError:
        try:
            host = host_raw.encode("idna").decode("ascii").lower()
        except UnicodeError as exc:
            raise InvalidUrlError("bad_host", "That website name isn't valid.") from exc
        try:
            host_unicode = host.encode("ascii").decode("idna")
        except UnicodeError:
            host_unicode = host
        if not all(lbl and len(lbl) <= 63 for lbl in host.split(".")) or "." not in host:
            raise InvalidUrlError("bad_host", "That website name isn't valid.") from None

    registrable: str | None = None
    subdomain = suffix = ""
    if not is_ip:
        ext = _extractor()(host)
        suffix = ext.suffix
        if ext.suffix and ext.domain:
            registrable = f"{ext.domain}.{ext.suffix}"
            subdomain = ext.subdomain
        else:  # unknown suffix (e.g. reserved .test): fall back to the last two labels
            labels = host.split(".")
            registrable = ".".join(labels[-2:])
            subdomain = ".".join(labels[:-2])
            suffix = labels[-1]

    default_port = {"http": 80, "https": 443}[scheme]
    netloc = host if port in (None, default_port) else f"{host}:{port}"
    if is_ip and ":" in host:
        netloc = f"[{host}]" if port in (None, default_port) else f"[{host}]:{port}"
    normalized = urlunsplit((scheme, netloc, parts.path or "/", parts.query, ""))
    if parts.fragment:
        transformations.append("Ignored the part after '#', which never reaches the website.")

    return NormalizedUrl(
        original=raw.strip(),
        normalized=normalized,
        scheme=scheme,
        host=host,
        host_unicode=host_unicode,
        port=None if port in (None, default_port) else port,
        path=parts.path or "/",
        query=parts.query,
        registrable_domain=registrable,
        subdomain=subdomain,
        suffix=suffix,
        is_ip=is_ip,
        has_userinfo=bool(parts.username or parts.password),
        transformations=transformations,
    )
