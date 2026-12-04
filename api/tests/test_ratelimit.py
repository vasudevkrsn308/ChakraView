import fakeredis
import httpx
import pytest
from starlette.requests import Request

from app.core import ratelimit
from app.core.errors import AppError
from app.core.ratelimit import Limit, MemoryBackend, RedisBackend, client_ip, enforce
from app.core.redis import set_redis


def _request(ip: str = "203.0.113.7", xff: str | None = None) -> Request:
    headers = [(b"x-forwarded-for", xff.encode())] if xff else []
    return Request({"type": "http", "headers": headers, "client": (ip, 1234), "path": "/"})


@pytest.mark.parametrize("backend_factory", ["memory", "redis"])
async def test_sliding_window_allows_then_blocks_then_recovers(backend_factory: str) -> None:
    if backend_factory == "redis":
        set_redis(fakeredis.FakeAsyncRedis())
        backend: MemoryBackend | RedisBackend = RedisBackend()
    else:
        backend = MemoryBackend()
    limit = Limit(3, 10)
    t = 1_000_000
    for i in range(3):
        assert (await backend.hit("k", limit, t + i)).allowed
    blocked = await backend.hit("k", limit, t + 5)
    assert not blocked.allowed
    assert 9 <= blocked.retry_after_s <= 10
    # Just before the first hit leaves the window: still blocked.
    assert not (await backend.hit("k", limit, t + 9_999)).allowed
    # After it: one slot frees up.
    assert (await backend.hit("k", limit, t + 10_001)).allowed
    set_redis(None)


async def test_enforce_raises_rate_limited_with_retry_after() -> None:
    req = _request()
    for _ in range(20):
        await enforce("urls.analyze", req)
    with pytest.raises(AppError) as exc:
        await enforce("urls.analyze", req)
    assert exc.value.code == "RATE_LIMITED"
    assert exc.value.status == 429
    assert exc.value.headers and int(exc.value.headers["Retry-After"]) > 0


async def test_signed_in_users_get_their_own_larger_bucket() -> None:
    req = _request()
    for _ in range(20):
        await enforce("urls.analyze", req)
    # Same IP, but a signed-in user is keyed by user id with a 100/hour limit.
    await enforce("urls.analyze", req, user_id="user-1")


async def test_user_only_bucket_rejects_anonymous() -> None:
    with pytest.raises(AppError) as exc:
        await enforce("breaches.check", _request())
    assert exc.value.code == "UNAUTHENTICATED"


async def test_subject_key_limits_across_ips() -> None:
    for i in range(10):
        await enforce("auth.login", _request(ip=f"198.51.100.{i}"), subject="email-hash")
    with pytest.raises(AppError):
        await enforce("auth.login", _request(ip="198.51.100.99"), subject="email-hash")


async def test_backend_failure_fails_closed_for_auth_and_open_otherwise(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    class Broken:
        async def hit(self, *_: object) -> None:
            raise ConnectionError("redis down")

    monkeypatch.setattr(ratelimit, "get_backend", lambda: Broken())
    await enforce("urls.analyze", _request())  # open: does not raise
    with pytest.raises(AppError) as exc:
        await enforce("auth.login", _request())
    assert exc.value.code == "RATE_LIMITED"


def test_client_ip_normalisation() -> None:
    # Visitor-supplied X-Forwarded-For is never trusted (security review 2026-12-05).
    assert client_ip(_request(ip="198.51.100.5", xff="192.0.2.1, 10.0.0.1")) == "198.51.100.5"
    assert client_ip(_request(ip="2001:db8:1:2:3:4:5:6")) == "2001:db8:1:2::/64"
    assert client_ip(_request(ip="::ffff:192.0.2.9")) == "192.0.2.9"
    assert client_ip(_request(ip="not-an-ip")) == "unknown"


def test_unknown_bucket_is_a_programming_error() -> None:
    with pytest.raises(ValueError):
        ratelimit.RateLimit("does.not.exist")


async def test_upstash_rest_backend_sends_lua_eval_and_parses_result(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    import json

    import httpx

    from app.core import upstash
    from app.core.ratelimit import UpstashRestBackend

    seen: list[list[str]] = []
    replies = iter([{"result": [1, 0]}, {"result": [0, 4200]}, {"error": "ERR boom"}])

    def handler(request: httpx.Request) -> httpx.Response:
        assert request.headers["authorization"] == "Bearer test-token"
        seen.append(json.loads(request.content))
        return httpx.Response(200, json=next(replies))

    upstash.set_client(
        httpx.AsyncClient(
            base_url="https://example.upstash.io",
            headers={"Authorization": "Bearer test-token"},
            transport=httpx.MockTransport(handler),
        )
    )
    try:
        backend = UpstashRestBackend()
        ok = await backend.hit("rl:k", Limit(3, 10), 1_000)
        assert ok.allowed
        assert seen[0][0] == "EVAL" and seen[0][2] == "1" and seen[0][3] == "rl:k"
        blocked = await backend.hit("rl:k", Limit(3, 10), 2_000)
        assert not blocked.allowed and blocked.retry_after_s == 5
        with pytest.raises(upstash.UpstashError):
            await backend.hit("rl:k", Limit(3, 10), 3_000)
    finally:
        upstash.set_client(None)


def test_rate_limit_multiplier_is_refused_in_production() -> None:
    from pydantic import ValidationError

    from app.core.config import Settings

    with pytest.raises(ValidationError):
        Settings(
            app_env="production",
            rate_limit_multiplier=50,
            session_secret_pepper="x" * 40,  # type: ignore[arg-type]
            csrf_secret="y" * 40,  # type: ignore[arg-type]
        )


def _proxied(ip: str, client_hdr: str | None, auth: str | None) -> Request:
    headers: list[tuple[bytes, bytes]] = []
    if client_hdr is not None:
        headers.append((b"x-cv-client-ip", client_hdr.encode()))
    if auth is not None:
        headers.append((b"x-cv-proxy-auth", auth.encode()))
    return Request({"type": "http", "headers": headers, "client": (ip, 1234), "path": "/"})


def test_client_ip_header_trusted_only_with_shared_secret(monkeypatch: pytest.MonkeyPatch) -> None:
    from pydantic import SecretStr

    from app.core.config import get_settings

    monkeypatch.setattr(get_settings(), "proxy_shared_secret", SecretStr("s3cret-from-web-proxy"))
    proxy_peer = "10.1.2.3"
    assert client_ip(_proxied(proxy_peer, "203.0.113.7", "s3cret-from-web-proxy")) == "203.0.113.7"
    assert client_ip(_proxied(proxy_peer, "203.0.113.7", "guessed")) == proxy_peer
    assert client_ip(_proxied(proxy_peer, "203.0.113.7", None)) == proxy_peer
    assert client_ip(_proxied(proxy_peer, "not-an-ip", "s3cret-from-web-proxy")) == proxy_peer


async def test_spoofed_forwarded_for_cannot_dodge_limits(client: httpx.AsyncClient) -> None:
    for i in range(20):
        r = await client.post(
            "/api/v1/urls/analyze",
            json={"url": "example.com"},
            headers={"X-Forwarded-For": f"203.0.113.{i}"},
        )
        assert r.status_code == 200
    r = await client.post(
        "/api/v1/urls/analyze",
        json={"url": "example.com"},
        headers={"X-Forwarded-For": "203.0.113.250"},
    )
    assert r.status_code == 429
