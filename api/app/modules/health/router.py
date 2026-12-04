"""Liveness and readiness (ARCHITECTURE.md §12). Readiness reports provider *configuration* only."""

import asyncio
from typing import Literal

from fastapi import APIRouter
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from app.core import upstash
from app.core.config import get_settings
from app.core.db import ping_db
from app.core.logging import log
from app.core.redis import get_redis
from app.core.responses import Envelope, ok

router = APIRouter(prefix="/health", tags=["health"])

CheckStatus = Literal["ok", "error", "not_used"]


class Live(BaseModel):
    status: Literal["ok"] = "ok"


class Ready(BaseModel):
    status: Literal["ok", "degraded"]
    checks: dict[str, CheckStatus]
    providers_configured: dict[str, bool]


@router.get("/live", response_model=Envelope[Live])
async def live() -> Envelope[Live]:
    return ok(Live())


# Neon computes scale to zero after ~5 idle minutes; waking one (plus TLS and pooler auth)
# can take several seconds. A shorter limit raised false "database down" alarms (found by the
# post-deploy smoke check, 2026-12-05).
TIMEOUTS_S = {"database": 10.0, "redis": 3.0}


async def _check(name: str, coro: object) -> CheckStatus:
    try:
        await asyncio.wait_for(coro, timeout=TIMEOUTS_S.get(name, 3.0))  # type: ignore[arg-type]
        return "ok"
    except Exception as exc:
        log.warning("readiness_check_failed", check=name, error_type=type(exc).__name__)
        return "error"


@router.get("/ready", response_model=Envelope[Ready])
async def ready() -> JSONResponse:
    # Redis only matters where it's in use (rate limits); local dev may use the memory limiter.
    backend = get_settings().rate_limit_backend
    if backend == "redis":
        db, redis = await asyncio.gather(
            _check("database", ping_db()),
            _check("redis", get_redis().ping()),  # pyright: ignore[reportUnknownMemberType]
        )
    elif backend == "upstash":
        db, redis = await asyncio.gather(
            _check("database", ping_db()), _check("redis", upstash.command("PING"))
        )
    else:
        db, redis = await _check("database", ping_db()), "not_used"
    checks: dict[str, CheckStatus] = {"database": db, "redis": redis}
    healthy = all(v in ("ok", "not_used") for v in checks.values())
    body = ok(
        Ready(
            status="ok" if healthy else "degraded",
            checks=checks,
            providers_configured=get_settings().provider_configured(),
        )
    )
    return JSONResponse(body.model_dump(mode="json"), status_code=200 if healthy else 503)
