"""Per-request context: request id (X-Request-ID) and body-size limits."""

import re
import time
from contextvars import ContextVar

import structlog
from starlette.datastructures import MutableHeaders
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.core.ids import uuid7

_request_id: ContextVar[str] = ContextVar("request_id", default="")
access_log = structlog.get_logger("chakraview.access")
_SAFE_INCOMING_ID = re.compile(r"^[A-Za-z0-9-]{8,64}$")

DEFAULT_MAX_BODY = 64 * 1024
# Path prefix -> max body bytes. Screenshot upload is the only large body (API.md §3).
BODY_LIMITS: dict[str, int] = {"/api/v1/screenshots/": 6 * 1024 * 1024}


def get_request_id() -> str:
    return _request_id.get()


class RequestContextMiddleware:
    """Pure ASGI middleware: assigns a request id and enforces the request body size limit."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        headers = dict(scope.get("headers") or [])
        incoming = headers.get(b"x-request-id", b"").decode("latin-1")
        rid = incoming if _SAFE_INCOMING_ID.match(incoming) else str(uuid7())
        token = _request_id.set(rid)
        structlog.contextvars.bind_contextvars(request_id=rid)

        path: str = scope.get("path", "")
        limit = next((v for k, v in BODY_LIMITS.items() if path.startswith(k)), DEFAULT_MAX_BODY)

        status = 500
        started = time.perf_counter()

        async def send_with_id(message: Message) -> None:
            nonlocal status
            if message["type"] == "http.response.start":
                status = int(message["status"])
                MutableHeaders(scope=message)["X-Request-ID"] = rid
            await send(message)

        try:
            declared = headers.get(b"content-length")
            if declared is not None and (not declared.isdigit() or int(declared) > limit):
                await _send_too_large(send_with_id, rid)
                return

            received = 0

            async def limited_receive() -> Message:
                nonlocal received
                message = await receive()
                if message["type"] == "http.request":
                    received += len(message.get("body", b""))
                    if received > limit:
                        raise _BodyTooLarge
                return message

            try:
                await self.app(scope, limited_receive, send_with_id)
            except _BodyTooLarge:
                await _send_too_large(send_with_id, rid)
        finally:
            # One access line per request (RUNBOOK.md: monitoring). Path only: never the query
            # string or body, so no submitted content or tokens reach the logs.
            log_fn = access_log.debug if path.startswith("/api/v1/health") else access_log.info
            log_fn(
                "request",
                method=scope.get("method", ""),
                path=path[:200],
                status=status,
                duration_ms=round((time.perf_counter() - started) * 1000, 1),
            )
            structlog.contextvars.unbind_contextvars("request_id")
            _request_id.reset(token)


class _BodyTooLarge(Exception):
    pass


async def _send_too_large(send: Send, rid: str) -> None:
    import json

    body = json.dumps(
        {
            "error": {
                "code": "PAYLOAD_TOO_LARGE",
                "message": "That's too large to process.",
                "request_id": rid,
            }
        }
    ).encode()
    await send(
        {
            "type": "http.response.start",
            "status": 413,
            "headers": [
                (b"content-type", b"application/json"),
                (b"content-length", str(len(body)).encode()),
            ],
        }
    )
    await send({"type": "http.response.body", "body": body})
