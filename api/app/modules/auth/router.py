"""/api/v1/auth: register, login, logout, me, csrf, sessions, password change (API.md §3)."""

import uuid
from datetime import UTC, datetime, timedelta
from typing import Annotated

from fastapi import APIRouter, Depends, Request, Response
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from sqlalchemy import delete, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_session, rowcount
from app.core.errors import AppError
from app.core.ratelimit import enforce
from app.core.responses import Envelope, ok
from app.modules.audit.service import record
from app.modules.auth.deps import require_user
from app.modules.auth.security import (
    email_subject,
    hash_password_async,
    needs_rehash,
    new_token,
    password_problem,
    verify_password_async,
)  # fmt: skip
from app.modules.auth.sessions import (
    CSRF_COOKIE,
    CurrentUser,
    clear_session_cookie,
    client_ip,
    create_session,
    ua_label,
)  # fmt: skip
from app.modules.users.models import Session, User, UserPreferences

router = APIRouter(prefix="/auth", tags=["auth"])
DB = Annotated[AsyncSession, Depends(get_session)]
Me = Annotated[CurrentUser, Depends(require_user)]

LOCK_AFTER = 10
LOCK_FOR = timedelta(minutes=15)


class UserOut(BaseModel):
    id: str
    email: str
    role: str
    created_at: datetime | None = None


class Credentials(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=False)
    email: EmailStr = Field(max_length=254)
    password: str = Field(min_length=1, max_length=256)


class CsrfOut(BaseModel):
    token: str


class SessionOut(BaseModel):
    id: str
    ua_label: str | None
    created_at: datetime
    last_seen_at: datetime
    current: bool


class PasswordChange(BaseModel):
    model_config = ConfigDict(extra="forbid")
    current_password: str = Field(min_length=1, max_length=256)
    new_password: str = Field(min_length=1, max_length=256)


def _user_out(u: User) -> UserOut:
    return UserOut(id=str(u.id), email=u.email, role=u.role, created_at=u.created_at)


@router.get("/csrf", response_model=Envelope[CsrfOut])
async def csrf(request: Request, response: Response) -> Envelope[CsrfOut]:
    token = request.cookies.get(CSRF_COOKIE) or new_token()
    response.set_cookie(
        CSRF_COOKIE,
        token,
        max_age=60 * 60 * 24 * 30,
        httponly=False,  # double-submit: the page reads it and echoes it in a header
        secure=request.url.scheme == "https",
        samesite="lax",
        path="/",
    )
    return ok(CsrfOut(token=token))


@router.get("/me", response_model=Envelope[UserOut | None])
async def me(request: Request, db: DB) -> Envelope[UserOut | None]:
    user = getattr(request.state, "user", None)
    if not isinstance(user, CurrentUser):
        return ok(None)
    row = await db.get(User, user.id)
    return ok(_user_out(row) if row else None)


@router.post("/register", status_code=201, response_model=Envelope[UserOut])
async def register(
    body: Credentials, request: Request, response: Response, db: DB
) -> Envelope[UserOut]:
    await enforce("auth.register", request)
    email = body.email.strip().lower()
    problem = password_problem(body.password, email)
    if problem:
        raise AppError(
            "VALIDATION_ERROR", 422, problem, fields=[{"field": "password", "issue": "weak"}]
        )
    user = User(email=email, password_hash=await hash_password_async(body.password))
    db.add(user)
    try:
        await db.flush()
    except IntegrityError as exc:
        await db.rollback()
        # Deviation from API.md (documented in MEMORY.md): explicit message instead of silent
        # success, because there is no email delivery yet. Rate limits curb enumeration.
        raise AppError(
            "CONFLICT", 409, "An account with this email already exists. Try signing in instead."
        ) from exc
    db.add(UserPreferences(user_id=user.id))
    await create_session(db, user, request, response)
    await record(
        db,
        "auth.register",
        actor_id=user.id,
        ip=client_ip(request),
        ua_label=ua_label(request.headers.get("user-agent")),
    )
    await db.commit()
    await db.refresh(user)
    return ok(_user_out(user))


@router.post("/login", response_model=Envelope[UserOut])
async def login(
    body: Credentials, request: Request, response: Response, db: DB
) -> Envelope[UserOut]:
    email = body.email.strip().lower()
    await enforce("auth.login", request, subject=email_subject(email))
    user = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()
    now = datetime.now(UTC)
    ip, ua = client_ip(request), ua_label(request.headers.get("user-agent"))

    if user and user.locked_until and user.locked_until > now:
        await record(
            db,
            "auth.login.failure",
            actor_id=user.id,
            ip=ip,
            ua_label=ua,
            meta={"reason": "locked"},
        )
        await db.commit()
        raise AppError(
            "RATE_LIMITED",
            429,
            "Too many failed attempts. Please try again in 15 minutes.",
            headers={"Retry-After": "900"},
        )

    if (
        not await verify_password_async(user.password_hash if user else None, body.password)
        or not user
        or user.status != "active"
    ):
        if user:
            user.failed_login_count += 1
            if user.failed_login_count >= LOCK_AFTER:
                user.locked_until = now + LOCK_FOR
                user.failed_login_count = 0
        await record(
            db,
            "auth.login.failure",
            actor_id=user.id if user else None,
            ip=ip,
            ua_label=ua,
            meta={"reason": "bad_credentials"},
        )
        await db.commit()
        raise AppError(
            "UNAUTHENTICATED", 401, "That email and password don't match. Please try again."
        )

    user.failed_login_count = 0
    user.locked_until = None
    if needs_rehash(user.password_hash):
        user.password_hash = await hash_password_async(body.password)
    await create_session(db, user, request, response)
    await record(db, "auth.login.success", actor_id=user.id, ip=ip, ua_label=ua)
    await db.commit()
    return ok(_user_out(user))


@router.post("/logout", status_code=204)
async def logout(request: Request, response: Response, db: DB) -> Response:
    user = getattr(request.state, "user", None)
    if isinstance(user, CurrentUser):
        await db.execute(delete(Session).where(Session.id == user.session_id))
        await record(db, "auth.logout", actor_id=user.id, ip=client_ip(request))
        await db.commit()
    out = Response(status_code=204)
    clear_session_cookie(out)
    return out


@router.get("/sessions", response_model=Envelope[list[SessionOut]])
async def list_sessions(user: Me, db: DB) -> Envelope[list[SessionOut]]:
    rows = (
        await db.execute(
            select(Session).where(Session.user_id == user.id).order_by(Session.last_seen_at.desc())
        )
    ).scalars()
    return ok(
        [
            SessionOut(
                id=str(s.id),
                ua_label=s.ua_label,
                created_at=s.created_at,
                last_seen_at=s.last_seen_at,
                current=s.id == user.session_id,
            )
            for s in rows
        ]
    )


@router.delete("/sessions/{session_id}", status_code=204)
async def revoke_session(session_id: uuid.UUID, user: Me, request: Request, db: DB) -> Response:
    result = await db.execute(
        delete(Session).where(Session.id == session_id, Session.user_id == user.id)
    )
    if not rowcount(result):
        raise AppError("NOT_FOUND", 404)
    await record(
        db, "session.revoked", actor_id=user.id, ip=client_ip(request), meta={"scope": "one"}
    )
    await db.commit()
    return Response(status_code=204)


@router.delete("/sessions", status_code=204)
async def revoke_other_sessions(user: Me, request: Request, db: DB) -> Response:
    count = (
        await db.execute(
            select(func.count())
            .select_from(Session)
            .where(Session.user_id == user.id, Session.id != user.session_id)
        )
    ).scalar_one()
    await db.execute(
        delete(Session).where(Session.user_id == user.id, Session.id != user.session_id)
    )
    await record(
        db,
        "session.revoked",
        actor_id=user.id,
        ip=client_ip(request),
        meta={"scope": "others", "session_count": count},
    )
    await db.commit()
    return Response(status_code=204)


@router.post("/password/change", status_code=204)
async def change_password(body: PasswordChange, user: Me, request: Request, db: DB) -> Response:
    await enforce("auth.login", request, subject=email_subject(user.email))
    row = await db.get(User, user.id)
    if row is None or not await verify_password_async(row.password_hash, body.current_password):
        raise AppError(
            "VALIDATION_ERROR",
            422,
            "Your current password isn't right.",
            fields=[{"field": "current_password", "issue": "invalid"}],
        )
    problem = password_problem(body.new_password, row.email)
    if problem:
        raise AppError(
            "VALIDATION_ERROR", 422, problem, fields=[{"field": "new_password", "issue": "weak"}]
        )
    row.password_hash = await hash_password_async(body.new_password)
    await db.execute(
        delete(Session).where(Session.user_id == user.id, Session.id != user.session_id)
    )
    await record(db, "auth.password.changed", actor_id=user.id, ip=client_ip(request))
    await db.commit()
    return Response(status_code=204)
