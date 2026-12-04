"""Minimal Upstash Redis REST client (https only, Bearer token).

Used when the API reaches Redis over HTTPS rather than the Redis TCP protocol: the same
commands, sent as a JSON array. Credentials come from Settings; nothing user-controlled is
ever used to build the URL.
"""

from typing import Any

import httpx

from app.core.config import get_settings

_client: httpx.AsyncClient | None = None


class UpstashError(RuntimeError):
    pass


def _get_client() -> httpx.AsyncClient:
    global _client
    if _client is None:
        s = get_settings()
        if not s.upstash_redis_rest_url or not s.upstash_redis_rest_token.get_secret_value():
            raise UpstashError("Upstash REST URL/token are not configured")
        if not s.upstash_redis_rest_url.startswith("https://"):
            raise UpstashError("Upstash REST URL must use https")
        _client = httpx.AsyncClient(
            base_url=s.upstash_redis_rest_url,
            headers={"Authorization": f"Bearer {s.upstash_redis_rest_token.get_secret_value()}"},
            timeout=httpx.Timeout(2.0, connect=2.0),
        )
    return _client


def set_client(client: httpx.AsyncClient | None) -> None:
    """Test hook."""
    global _client
    _client = client


async def command(*args: str | int) -> Any:
    response = await _get_client().post("/", json=[str(a) for a in args])
    try:
        body: dict[str, Any] = response.json()
    except ValueError as exc:
        raise UpstashError(f"non-JSON response (HTTP {response.status_code})") from exc
    if response.status_code != 200 or "error" in body:
        # Upstash error strings describe the command problem; they never contain the token.
        raise UpstashError(str(body.get("error", f"HTTP {response.status_code}")))
    return body.get("result")


async def close() -> None:
    global _client
    if _client is not None:
        await _client.aclose()
    _client = None
