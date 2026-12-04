"""Server-side sessions: opaque cookie token, keyed hash stored (ARCHITECTURE.md §5)."""

import re
import uuid
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta

from fastapi import Request, Response
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.modules.audit.service import ip_prefix
from app.modules.auth.security import new_token, token_hash
from app.modules.users.models import Session, User

SESSION_COOKIE = "cv_session"
CSRF_COOKIE = "cv_csrf"
IDLE = timedelta(days=7)
ABSOLUTE = timedelta(days=30)
TOUCH_EVERY = timedelta(minutes=5)


@dataclass(frozen=True)
class CurrentUser:
    id: uuid.UUID
    email: str
    role: str
    session_id: uuid.UUID


def ua_label(user_agent: str | None) -> str | None:
    """Coarse label like 'Chrome on Android'. Never the full user-agent string."""
    if not user_agent:
        return None
    ua = user_agent.lower()
    browser = next(
        (
            name
            for key, name in (
                ("edg/", "Edge"),
                ("opr/", "Opera"),
                ("samsungbrowser", "Samsung Internet"),
                ("chrome/", "Chrome"),
                ("firefox/", "Firefox"),
                ("safari/", "Safari"),
            )
            if key in ua
        ),
        "Browser",
    )
    system = next(
        (
            name
            for key, name in (
                ("android", "Android"),
                ("iphone", "iPhone"),
                ("ipad", "iPad"),
                ("windows", "Windows"),
                ("mac os", "Mac"),
                ("linux", "Linux"),
            )
            if key in ua
        ),
        "unknown device",
    )
    return re.sub(r"\s+", " ", f"{browser} on {system}")[:120]


def client_ip(request: Request) -> str | None:
    if get_settings().trust_forwarded_for:
        fwd = request.headers.get("x-forwarded-for", "").split(",")[0].strip()
        if fwd:
            return fwd
    return request.client.host if request.client else None


def _cookie_secure() -> bool:
    return get_settings().app_base_url.startswith("https://")


async def create_session(
    db: AsyncSession, user: User, request: Request, response: Response
) -> Session:
    token = new_token()
    now = datetime.now(UTC)
    session = Session(
        user_id=user.id,
        token_hash=token_hash(token),
        idle_expires_at=now + IDLE,
        absolute_expires_at=now + ABSOLUTE,
        ua_label=ua_label(request.headers.get("user-agent")),
        ip_prefix=ip_prefix(client_ip(request)),
    )
    db.add(session)
    await db.flush()
    response.set_cookie(
        SESSION_COOKIE,
        token,
        max_age=int(ABSOLUTE.total_seconds()),
        httponly=True,
        secure=_cookie_secure(),
        samesite="lax",
        path="/",
    )
    return session


def clear_session_cookie(response: Response) -> None:
    response.delete_cookie(SESSION_COOKIE, path="/", secure=_cookie_secure(), samesite="lax")


async def resolve(db: AsyncSession, token: str) -> CurrentUser | None:
    now = datetime.now(UTC)
    row = (
        await db.execute(
            select(Session, User)
            .join(User, User.id == Session.user_id)
            .where(Session.token_hash == token_hash(token))
        )
    ).first()
    if row is None:
        return None
    session, user = row.tuple()
    if session.idle_expires_at <= now or session.absolute_expires_at <= now:
        await db.execute(delete(Session).where(Session.id == session.id))
        await db.commit()
        return None
    if user.status != "active":
        return None
    if now - session.last_seen_at > TOUCH_EVERY:
        session.last_seen_at = now
        session.idle_expires_at = min(now + IDLE, session.absolute_expires_at)
        await db.commit()
    return CurrentUser(id=user.id, email=user.email, role=user.role, session_id=session.id)
