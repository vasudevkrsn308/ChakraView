"""Short-lived key/value cache on the same backend as rate limiting (memory, Redis or Upstash).

Used for server-held data that must outlive one request briefly, e.g. an assessment kept for
30 minutes so a signed-in user can save it without the client re-sending (untrusted) JSON.
"""

import time

from app.core import upstash
from app.core.config import get_settings
from app.core.redis import get_redis

_memory: dict[str, tuple[float, str]] = {}


async def set_value(key: str, value: str, ttl_s: int) -> None:
    backend = get_settings().rate_limit_backend
    if backend == "memory":
        _memory[key] = (time.monotonic() + ttl_s, value)
        if len(_memory) > 5000:  # crude bound for dev
            now = time.monotonic()
            for k in [k for k, (exp, _) in _memory.items() if exp < now]:
                _memory.pop(k, None)
    elif backend == "upstash":
        await upstash.command("SET", key, value, "EX", ttl_s)
    else:
        await get_redis().set(key, value, ex=ttl_s)  # pyright: ignore[reportUnknownMemberType]


async def get_value(key: str) -> str | None:
    backend = get_settings().rate_limit_backend
    if backend == "memory":
        hit = _memory.get(key)
        if not hit or hit[0] < time.monotonic():
            _memory.pop(key, None)
            return None
        return hit[1]
    if backend == "upstash":
        result = await upstash.command("GET", key)
        return result if isinstance(result, str) else None
    raw = await get_redis().get(key)  # pyright: ignore[reportUnknownMemberType]
    return raw.decode() if isinstance(raw, bytes) else None


async def delete_value(key: str) -> None:
    backend = get_settings().rate_limit_backend
    if backend == "memory":
        _memory.pop(key, None)
    elif backend == "upstash":
        await upstash.command("DEL", key)
    else:
        await get_redis().delete(key)  # pyright: ignore[reportUnknownMemberType]


def clear_memory() -> None:
    """Test hook."""
    _memory.clear()
