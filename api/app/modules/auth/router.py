"""/api/v1/auth: register, login, logout, me, csrf, sessions, password change (API.md §3)."""

import uuid
from datetime import UTC, datetime, timedelta
from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Depends, Request, Response
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from sqlalchemy import delete, func, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.db import get_session, rowcount
from app.core.errors import AppError
from app.core.logging import log
from app.core.ratelimit import enforce
from app.core.responses import Envelope, ok
from app.modules.audit.service import record
from app.modules.auth.deps import require_user
from app.modules.auth.emails import email_verification, password_reset
from app.modules.auth.security import (
    email_subject,
    hash_password_async,
    needs_rehash,
    new_token,
    password_problem,
    token_hash,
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
from app.modules.users.models import AuthToken, Session, User, UserPreferences
from app.providers.mail import send_email

router = APIRouter(prefix="/auth", tags=["auth"])
DB = Annotated[AsyncSession, Depends(get_session)]
Me = Annotated[CurrentUser, Depends(require_user)]

LOCK_AFTER = 10
LOCK_FOR = timedelta(minutes=15)


class UserOut(BaseModel):
    id: str
    email: str
    role: str
    email_verified: bool = False
    created_at: datetime | None = None


class Credentials(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid", str_strip_whitespace=False)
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
    model_config = ConfigDict(strict=True, extra="forbid")
    current_password: str = Field(min_length=1, max_length=256)
    new_password: str = Field(min_length=1, max_length=256)


def _user_out(u: User) -> UserOut:
    return UserOut(
        id=str(u.id),
        email=u.email,
        role=u.role,
        email_verified=u.email_verified_at is not None,
        created_at=u.created_at,
    )


@router.get("/csrf", response_model=Envelope[CsrfOut])
async def csrf(request: Request, response: Response) -> Envelope[CsrfOut]:
    token = request.cookies.get(CSRF_COOKIE) or new_token()
    response.set_cookie(
        CSRF_COOKIE,
        token,
        max_age=60 * 60 * 24 * 30,
        httponly=False,  # double-submit: the page reads it and echoes it in a header
        secure=get_settings().app_base_url.startswith("https://"),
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
    body: Credentials,
    request: Request,
    response: Response,
    background: BackgroundTasks,
    db: DB,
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
    link, token_id = await _new_verify_link(db, user)
    await db.commit()
    await db.refresh(user)
    background.add_task(_send_verify_email, user.email, link, token_id)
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
            "Too many requests. Please try again in 15 minutes.",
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


# ---------- Forgot / reset password (API.md §3) ----------

RESET_MINUTES = 30


class ForgotIn(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    email: EmailStr = Field(max_length=254)


class ResetIn(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    token: str = Field(min_length=20, max_length=200)
    new_password: str = Field(min_length=1, max_length=256)


class AcceptedOut(BaseModel):
    message: str


async def _send_reset_email(to: str, link: str, token_id: str) -> None:
    subject, text, html = password_reset(link, RESET_MINUTES)
    try:
        await send_email(
            to=to, subject=subject, text=text, html=html, idempotency_key=f"reset-{token_id}"
        )
    except Exception as exc:
        log.error("password_reset_email_failed", error_type=type(exc).__name__)


@router.post("/password/forgot", status_code=202, response_model=Envelope[AcceptedOut])
async def forgot_password(
    body: ForgotIn, request: Request, background: BackgroundTasks, db: DB
) -> Envelope[AcceptedOut]:
    """Same answer whether or not the account exists (no account discovery)."""
    email = body.email.strip().lower()
    await enforce("auth.password_forgot", request)
    await enforce("auth.password_forgot.email", request, subject=email_subject(email))
    user = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()
    if user and user.status == "active":
        now = datetime.now(UTC)
        # Only the newest link works: retire any earlier unused reset links.
        await db.execute(
            update(AuthToken)
            .where(
                AuthToken.user_id == user.id,
                AuthToken.purpose == "reset_password",
                AuthToken.used_at.is_(None),
            )
            .values(used_at=now)
        )
        raw = new_token()
        token = AuthToken(
            user_id=user.id,
            purpose="reset_password",
            token_hash=token_hash(raw),
            expires_at=now + timedelta(minutes=RESET_MINUTES),
        )
        db.add(token)
        await record(db, "auth.password.reset_requested", actor_id=user.id, ip=client_ip(request))
        await db.commit()
        # After '#': browsers never send the fragment to servers, so it stays out of access logs.
        link = f"{get_settings().app_base_url.rstrip('/')}/reset-password#token={raw}"
        # Sent after the response so timing doesn't reveal whether the account exists.
        background.add_task(_send_reset_email, user.email, link, str(token.id))
    return ok(
        AcceptedOut(
            message="If an account exists for that email, we've sent a link to reset the password."
        )
    )


@router.post("/password/reset", status_code=204)
async def reset_password(body: ResetIn, request: Request, db: DB) -> Response:
    await enforce("auth.password_forgot", request)
    now = datetime.now(UTC)
    row = (
        await db.execute(
            select(AuthToken, User)
            .join(User, User.id == AuthToken.user_id)
            .where(
                AuthToken.token_hash == token_hash(body.token),
                AuthToken.purpose == "reset_password",
            )
        )
    ).first()
    if row is None:
        raise AppError(
            "VALIDATION_ERROR",
            422,
            "This reset link isn't valid. Request a new one.",
            fields=[{"field": "token", "issue": "invalid"}],
        )
    token, user = row.tuple()
    if token.used_at is not None or token.expires_at <= now or user.status != "active":
        raise AppError(
            "VALIDATION_ERROR",
            422,
            "This reset link has expired or was already used. Request a new one.",
            fields=[{"field": "token", "issue": "expired"}],
        )
    problem = password_problem(body.new_password, user.email)
    if problem:
        raise AppError(
            "VALIDATION_ERROR", 422, problem, fields=[{"field": "new_password", "issue": "weak"}]
        )
    user.password_hash = await hash_password_async(body.new_password)
    user.failed_login_count = 0
    user.locked_until = None
    token.used_at = now
    await db.execute(delete(Session).where(Session.user_id == user.id))  # sign out everywhere
    await record(db, "auth.password.reset", actor_id=user.id, ip=client_ip(request))
    await db.commit()
    return Response(status_code=204)


# ---------- Email verification ----------

VERIFY_HOURS = 48


class VerifyIn(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    token: str = Field(min_length=20, max_length=200)


async def _new_verify_link(db: AsyncSession, user: User) -> tuple[str, str]:
    """Retire older unused verification links and create a new one (caller commits)."""
    now = datetime.now(UTC)
    await db.execute(
        update(AuthToken)
        .where(
            AuthToken.user_id == user.id,
            AuthToken.purpose == "verify_email",
            AuthToken.used_at.is_(None),
        )
        .values(used_at=now)
    )
    raw = new_token()
    token = AuthToken(
        user_id=user.id,
        purpose="verify_email",
        token_hash=token_hash(raw),
        expires_at=now + timedelta(hours=VERIFY_HOURS),
    )
    db.add(token)
    await db.flush()
    # After '#': the token never reaches a server log as part of a URL.
    return f"{get_settings().app_base_url.rstrip('/')}/verify-email#token={raw}", str(token.id)


async def _send_verify_email(to: str, link: str, token_id: str) -> None:
    subject, text, html = email_verification(link, VERIFY_HOURS)
    try:
        await send_email(
            to=to, subject=subject, text=text, html=html, idempotency_key=f"verify-{token_id}"
        )
    except Exception as exc:
        log.error("verify_email_failed", error_type=type(exc).__name__)


@router.post("/verify/send", status_code=202, response_model=Envelope[AcceptedOut])
async def send_verification(
    user: Me, request: Request, background: BackgroundTasks, db: DB
) -> Envelope[AcceptedOut]:
    """Send (again) the confirm-your-email link to the signed-in user's address."""
    await enforce("auth.verify_send", request, subject=str(user.id))
    row = await db.get(User, user.id)
    if row is None:
        raise AppError("UNAUTHENTICATED", 401, "Please sign in to continue.")
    if row.email_verified_at is not None:
        return ok(AcceptedOut(message="Your email is already confirmed."))
    link, token_id = await _new_verify_link(db, row)
    await record(db, "auth.verify.requested", actor_id=row.id, ip=client_ip(request))
    await db.commit()
    background.add_task(_send_verify_email, row.email, link, token_id)
    return ok(AcceptedOut(message="We've sent a confirmation link to your email."))


@router.post("/verify/confirm", response_model=Envelope[UserOut])
async def confirm_verification(body: VerifyIn, request: Request, db: DB) -> Envelope[UserOut]:
    """Works without being signed in: the link may be opened on another device."""
    await enforce("auth.verify_confirm", request)
    now = datetime.now(UTC)
    row = (
        await db.execute(
            select(AuthToken, User)
            .join(User, User.id == AuthToken.user_id)
            .where(
                AuthToken.token_hash == token_hash(body.token),
                AuthToken.purpose == "verify_email",
            )
        )
    ).first()
    if row is None:
        raise AppError(
            "VALIDATION_ERROR",
            422,
            "This confirmation link isn't valid. Request a new one.",
            fields=[{"field": "token", "issue": "invalid"}],
        )
    token, user = row.tuple()
    if token.used_at is not None or token.expires_at <= now:
        raise AppError(
            "VALIDATION_ERROR",
            422,
            "This confirmation link has expired or was already used. Request a new one.",
            fields=[{"field": "token", "issue": "expired"}],
        )
    token.used_at = now
    if user.email_verified_at is None:
        user.email_verified_at = now
    await record(db, "auth.verify.confirmed", actor_id=user.id, ip=client_ip(request))
    await db.commit()
    await db.refresh(user)
    return ok(_user_out(user))
