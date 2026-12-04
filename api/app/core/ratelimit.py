"""Sliding-window rate limiting (ARCHITECTURE.md §7.5, API.md §4).

Keyed by user id when signed in, else by client IP (IPv6 collapsed to /64).
Redis backend everywhere that is deployed; the in-memory backend exists for local dev and tests.
"""

import asyncio
import ipaddress
import math
import time
from collections import defaultdict, deque
from dataclasses import dataclass
from typing import Protocol

from fastapi import Request

from app.core import upstash
from app.core.config import get_settings
from app.core.errors import AppError
from app.core.ids import uuid7
from app.core.logging import log
from app.core.redis import get_redis


@dataclass(frozen=True)
class Limit:
    max_requests: int
    window_s: int


@dataclass(frozen=True)
class Bucket:
    anonymous: Limit | None
    user: Limit | None


HOUR, DAY = 3600, 86400

# API.md §4. `None` means the audience cannot use the endpoint at all (auth enforced elsewhere).
BUCKETS: dict[str, Bucket] = {
    "auth.login": Bucket(Limit(10, 900), Limit(10, 900)),
    "auth.register": Bucket(Limit(5, HOUR), Limit(5, HOUR)),
    "auth.password_forgot": Bucket(Limit(10, HOUR), Limit(10, HOUR)),
    "auth.password_forgot.email": Bucket(Limit(3, HOUR), Limit(3, HOUR)),
    "urls.analyze": Bucket(Limit(20, HOUR), Limit(100, HOUR)),
    "messages.analyze": Bucket(Limit(15, HOUR), Limit(60, HOUR)),
    "screenshots.analyze": Bucket(Limit(5, HOUR), Limit(20, HOUR)),
    "screenshots.analyze.daily": Bucket(Limit(15, DAY), Limit(60, DAY)),
    "assistant.chat": Bucket(Limit(20, DAY), Limit(100, DAY)),
    "breaches.check": Bucket(None, Limit(5, DAY)),
    "writes": Bucket(None, Limit(120, HOUR)),
    "admin": Bucket(None, Limit(300, HOUR)),
}


@dataclass(frozen=True)
class Decision:
    allowed: bool
    retry_after_s: int = 0


class Backend(Protocol):
    async def hit(self, key: str, limit: Limit, now_ms: int) -> Decision: ...


_SLIDING_WINDOW_LUA = """
local key = KEYS[1]
local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
redis.call('ZREMRANGEBYSCORE', key, 0, now - window)
local count = redis.call('ZCARD', key)
if count >= limit then
  local oldest = redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')
  return {0, tonumber(oldest[2]) + window - now}
end
redis.call('ZADD', key, now, ARGV[4])
redis.call('PEXPIRE', key, window)
return {1, 0}
"""


class RedisBackend:
    async def hit(self, key: str, limit: Limit, now_ms: int) -> Decision:
        result = await get_redis().eval(  # type: ignore[misc]
            _SLIDING_WINDOW_LUA,
            1,
            key,
            now_ms,
            limit.window_s * 1000,
            limit.max_requests,
            str(uuid7()),
        )
        allowed, retry_ms = int(result[0]), int(result[1])
        return Decision(bool(allowed), math.ceil(retry_ms / 1000) if not allowed else 0)


class UpstashRestBackend:
    """Same atomic Lua sliding window, executed by Upstash over HTTPS."""

    async def hit(self, key: str, limit: Limit, now_ms: int) -> Decision:
        result = await upstash.command(
            "EVAL",
            _SLIDING_WINDOW_LUA,
            1,
            key,
            now_ms,
            limit.window_s * 1000,
            limit.max_requests,
            str(uuid7()),
        )
        allowed, retry_ms = int(result[0]), int(result[1])
        return Decision(bool(allowed), math.ceil(retry_ms / 1000) if not allowed else 0)


class MemoryBackend:
    """Single-process only. Never used in production (enforced by Settings)."""

    def __init__(self) -> None:
        self._hits: dict[str, deque[int]] = defaultdict(deque)
        self._lock = asyncio.Lock()

    async def hit(self, key: str, limit: Limit, now_ms: int) -> Decision:
        window_ms = limit.window_s * 1000
        async with self._lock:
            q = self._hits[key]
            while q and q[0] <= now_ms - window_ms:
                q.popleft()
            if len(q) >= limit.max_requests:
                return Decision(False, math.ceil((q[0] + window_ms - now_ms) / 1000))
            q.append(now_ms)
            return Decision(True)

    def reset(self) -> None:
        self._hits.clear()


_memory_backend = MemoryBackend()


def get_backend() -> Backend:
    backend = get_settings().rate_limit_backend
    if backend == "memory":
        return _memory_backend
    if backend == "upstash":
        return UpstashRestBackend()
    return RedisBackend()


def client_ip(request: Request) -> str:
    """Client address. X-Forwarded-For is honoured only when we sit behind our own proxy."""
    raw = ""
    if get_settings().trust_forwarded_for:
        forwarded = request.headers.get("x-forwarded-for", "")
        raw = forwarded.split(",")[0].strip()
    if not raw and request.client:
        raw = request.client.host
    try:
        ip = ipaddress.ip_address(raw)
    except ValueError:
        return "unknown"
    if isinstance(ip, ipaddress.IPv6Address):
        if ip.ipv4_mapped:
            return str(ip.ipv4_mapped)
        return str(ipaddress.IPv6Network(f"{ip}/64", strict=False).network_address) + "/64"
    return str(ip)


async def enforce(
    bucket_name: str, request: Request, user_id: str | None = None, *, subject: str | None = None
) -> None:
    """Raise AppError(RATE_LIMITED) if the caller exceeded the bucket.

    `subject` adds an extra per-subject key (e.g. hashed target email for login attempts).
    If the limiter backend itself fails, we fail **closed** for auth buckets and **open** (logged)
    for others, so an outage cannot be used to brute-force accounts.
    """
    bucket = BUCKETS[bucket_name]
    limit = bucket.user if user_id else bucket.anonymous
    if limit is None:
        raise AppError("UNAUTHENTICATED", 401)
    multiplier = get_settings().rate_limit_multiplier
    if multiplier != 1:
        limit = Limit(limit.max_requests * multiplier, limit.window_s)
    who = f"u:{user_id}" if user_id else f"ip:{client_ip(request)}"
    keys = [f"rl:{bucket_name}:{who}"]
    if subject:
        keys.append(f"rl:{bucket_name}:s:{subject}")

    now_ms = time.time_ns() // 1_000_000
    backend = get_backend()
    for key in keys:
        try:
            decision = await backend.hit(key, limit, now_ms)
        except Exception as exc:
            log.error("rate_limiter_unavailable", bucket=bucket_name, error_type=type(exc).__name__)
            if bucket_name.startswith("auth."):
                raise AppError("RATE_LIMITED", 429, headers={"Retry-After": "60"}) from exc
            return
        if not decision.allowed:
            retry = max(1, decision.retry_after_s)
            raise AppError(
                "RATE_LIMITED",
                429,
                f"Too many requests. Please try again in {_human(retry)}.",
                headers={"Retry-After": str(retry)},
            )


def _human(seconds: int) -> str:
    if seconds < 90:
        return f"{seconds} seconds"
    if seconds < 5400:
        return f"{math.ceil(seconds / 60)} minutes"
    return f"{math.ceil(seconds / 3600)} hours"


class RateLimit:
    """FastAPI dependency: `Depends(RateLimit("urls.analyze"))`.

    `request.state.user_id` is set by the auth layer (Phase 6); until then callers are anonymous.
    """

    def __init__(self, bucket: str) -> None:
        if bucket not in BUCKETS:
            raise ValueError(f"unknown rate-limit bucket {bucket!r}")
        self.bucket = bucket

    async def __call__(self, request: Request) -> None:
        user_id = getattr(request.state, "user_id", None)
        await enforce(self.bucket, request, user_id)
