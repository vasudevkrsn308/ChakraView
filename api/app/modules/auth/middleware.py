"""Per-request auth context + CSRF protection for every state-changing API call.

CSRF (ARCHITECTURE.md §5): SameSite=Lax cookies, plus
  1. if an Origin header is present it must be one of ours, and
  2. a double-submit token: header X-CSRF-Token must equal the cv_csrf cookie.
Applied to ALL unsafe methods under /api/v1 (including login/register, which prevents
login-CSRF), so a new endpoint can't forget it.
"""

import hmac
from collections.abc import Awaitable, Callable

from fastapi import Request, Response

from app.core.config import get_settings
from app.core.db import get_engine
from app.core.errors import error_response
from app.core.logging import log
from app.modules.auth.sessions import CSRF_COOKIE, SESSION_COOKIE, resolve

UNSAFE = frozenset({"POST", "PUT", "PATCH", "DELETE"})


def _allowed_origins() -> set[str]:
    s = get_settings()
    return {s.app_base_url.rstrip("/"), *(o.rstrip("/") for o in s.cors_origins)}


async def auth_context_middleware(
    request: Request, call_next: Callable[[Request], Awaitable[Response]]
) -> Response:
    request.state.user = None
    request.state.user_id = None
    path = request.url.path

    if path.startswith("/api/v1/") and request.method in UNSAFE:
        origin = request.headers.get("origin")
        if origin and origin.rstrip("/") not in _allowed_origins():
            return error_response("FORBIDDEN", 403, "This request came from another website.")
        cookie = request.cookies.get(CSRF_COOKIE, "")
        header = request.headers.get("x-csrf-token", "")
        if not cookie or not header or not hmac.compare_digest(cookie, header):
            return error_response(
                "FORBIDDEN", 403, "Your session security check failed. Please refresh the page."
            )

    token = request.cookies.get(SESSION_COOKIE)
    if token and path.startswith("/api/v1/"):
        from sqlalchemy.ext.asyncio import AsyncSession

        try:
            async with AsyncSession(get_engine(), expire_on_commit=False) as db:
                user = await resolve(db, token)
        except Exception as exc:
            log.error("session_lookup_failed", error_type=type(exc).__name__)
            user = None
        request.state.user = user
        request.state.user_id = str(user.id) if user else None
    return await call_next(request)
