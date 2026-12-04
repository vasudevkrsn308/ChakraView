"""Auth dependencies. The backend is the only authority; frontend checks are cosmetic."""

from fastapi import Request

from app.core.errors import AppError
from app.modules.auth.sessions import CurrentUser


def optional_user(request: Request) -> CurrentUser | None:
    user = getattr(request.state, "user", None)
    return user if isinstance(user, CurrentUser) else None


def require_user(request: Request) -> CurrentUser:
    user = optional_user(request)
    if user is None:
        raise AppError("UNAUTHENTICATED", 401)
    return user
