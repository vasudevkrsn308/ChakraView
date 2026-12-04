"""Password hashing and token primitives (ARCHITECTURE.md §5). No custom crypto."""

import asyncio
import hashlib
import hmac
import secrets

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError

from app.core.config import get_settings

# argon2-cffi defaults are Argon2id (t=3, m=64 MiB, p=4) per RFC 9106 "low memory" profile.
_hasher = PasswordHasher()
# Verified against when the email doesn't exist, so response timing doesn't reveal accounts.
_DUMMY_HASH = _hasher.hash("timing-equaliser-not-a-real-password")

MIN_PASSWORD = 10
MAX_PASSWORD = 128
_COMMON = frozenset(
    {
        "password123", "1234567890", "qwertyuiop", "password12", "iloveyou12", "123456789a",
        "india12345", "qwerty1234", "abcd123456", "welcome123", "admin12345", "letmein123",
    }
)  # fmt: skip


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(stored_hash: str | None, password: str) -> bool:
    try:
        return _hasher.verify(stored_hash or _DUMMY_HASH, password) and stored_hash is not None
    except (VerifyMismatchError, VerificationError, InvalidHashError):
        return False


async def hash_password_async(password: str) -> str:
    """Argon2 is deliberately slow (~0.1-0.5 s): run it off the event loop so one sign-up
    can't stall every other request."""
    return await asyncio.to_thread(hash_password, password)


async def verify_password_async(stored_hash: str | None, password: str) -> bool:
    return await asyncio.to_thread(verify_password, stored_hash, password)


def needs_rehash(stored_hash: str) -> bool:
    return _hasher.check_needs_rehash(stored_hash)


def password_problem(password: str, email: str) -> str | None:
    """Server-side policy (the browser also shows a strength meter). Returns a message or None."""
    if len(password) < MIN_PASSWORD:
        return f"Use at least {MIN_PASSWORD} characters."
    if len(password) > MAX_PASSWORD:
        return f"Use at most {MAX_PASSWORD} characters."
    lowered = password.lower()
    if lowered in _COMMON or len(set(password)) < 4:
        return "That password is too easy to guess. Try a few random words together."
    local = email.split("@", 1)[0].lower()
    if len(local) >= 4 and local in lowered:
        return "Don't include your email name in your password."
    return None


def new_token() -> str:
    return secrets.token_urlsafe(32)  # 256 bits


def token_hash(token: str) -> bytes:
    """Keyed hash so a database leak alone can't be used to forge or look up sessions."""
    pepper = get_settings().session_secret_pepper.get_secret_value().encode()
    return hmac.new(pepper or b"dev-only-pepper", token.encode(), hashlib.sha256).digest()


def email_subject(email: str) -> str:
    """Rate-limit key for a target email without storing the email itself."""
    return hmac.new(b"rl-email", email.strip().lower().encode(), hashlib.sha256).hexdigest()[:32]
