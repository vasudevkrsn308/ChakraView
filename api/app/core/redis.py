"""Shared Redis client (rate limits, caches). Created lazily."""

from redis.asyncio import Redis

from app.core.config import get_settings

_client: Redis | None = None


def get_redis() -> Redis:
    global _client
    if _client is None:
        _client = Redis.from_url(  # pyright: ignore[reportUnknownMemberType] (redis stub gap)
            get_settings().redis_url,
            socket_connect_timeout=2,
            socket_timeout=2,
            decode_responses=False,
        )
    return _client


def set_redis(client: Redis | None) -> None:
    """Test hook: inject a fake client."""
    global _client
    _client = client


async def close_redis() -> None:
    global _client
    if _client is not None:
        await _client.aclose()
    _client = None
