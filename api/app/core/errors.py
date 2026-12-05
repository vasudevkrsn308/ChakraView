"""Error envelope and handlers (API.md §1). Never leak stack traces or internal details."""

from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.logging import log
from app.core.request_context import get_request_id

_STATUS_CODES = {
    400: "BAD_REQUEST",
    401: "UNAUTHENTICATED",
    403: "FORBIDDEN",
    404: "NOT_FOUND",
    405: "METHOD_NOT_ALLOWED",
    409: "CONFLICT",
    413: "PAYLOAD_TOO_LARGE",
    415: "UNSUPPORTED_MEDIA",
    422: "VALIDATION_ERROR",
    429: "RATE_LIMITED",
    503: "PROVIDER_UNAVAILABLE",
}

_DEFAULT_MESSAGES = {
    "BAD_REQUEST": "The request could not be understood.",
    "UNAUTHENTICATED": "Please sign in to continue.",
    "FORBIDDEN": "You don't have permission to do that.",
    "NOT_FOUND": "We couldn't find what you were looking for.",
    "METHOD_NOT_ALLOWED": "That action isn't supported here.",
    "CONFLICT": "That conflicts with the current state. Please refresh and try again.",
    "PAYLOAD_TOO_LARGE": "That's too large to process.",
    "UNSUPPORTED_MEDIA": "That file or content type isn't supported.",
    "VALIDATION_ERROR": "Some of the details need fixing.",
    "RATE_LIMITED": "Too many requests. Please wait a little and try again.",
    "PROVIDER_UNAVAILABLE": "We couldn't run any checks right now. Please try again later.",
    "INTERNAL": "Something went wrong on our side. Please try again.",
}


class AppError(Exception):
    """Domain error with a stable code and a human-readable, safe message."""

    def __init__(
        self,
        code: str,
        status: int,
        message: str | None = None,
        *,
        fields: list[dict[str, str]] | None = None,
        headers: dict[str, str] | None = None,
    ) -> None:
        self.code = code
        self.status = status
        self.message = message or _DEFAULT_MESSAGES.get(code, _DEFAULT_MESSAGES["INTERNAL"])
        self.fields = fields
        self.headers = headers
        super().__init__(code)


def error_response(
    code: str,
    status: int,
    message: str | None = None,
    *,
    fields: list[dict[str, str]] | None = None,
    headers: dict[str, str] | None = None,
) -> JSONResponse:
    body: dict[str, Any] = {
        "code": code,
        "message": message or _DEFAULT_MESSAGES.get(code, _DEFAULT_MESSAGES["INTERNAL"]),
        "request_id": get_request_id(),
    }
    if fields:
        body["fields"] = fields
    return JSONResponse({"error": body}, status_code=status, headers=headers)


def _field_issues(exc: RequestValidationError) -> list[dict[str, str]]:
    issues: list[dict[str, str]] = []
    for err in exc.errors():
        loc = [str(p) for p in err.get("loc", ()) if p not in ("body", "query", "path")]
        # Report the error type only; never echo the submitted value back.
        issues.append(
            {"field": ".".join(loc) or "request", "issue": str(err.get("type", "invalid"))}
        )
    return issues


def _tr(request: Request, message: str) -> str:
    """Error text in the visitor's language (Accept-Language); English if not translated."""
    from app.modules.i18n.localize import request_lang, translate

    return translate(message, request_lang(request))


def install_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppError)
    async def _app_error(request: Request, exc: AppError) -> JSONResponse:
        return error_response(
            exc.code, exc.status, _tr(request, exc.message), fields=exc.fields, headers=exc.headers
        )

    @app.exception_handler(RequestValidationError)
    async def _validation(request: Request, exc: RequestValidationError) -> JSONResponse:
        msg = _tr(request, _DEFAULT_MESSAGES["VALIDATION_ERROR"])
        return error_response("VALIDATION_ERROR", 422, msg, fields=_field_issues(exc))

    @app.exception_handler(StarletteHTTPException)
    async def _http(request: Request, exc: StarletteHTTPException) -> JSONResponse:
        code = _STATUS_CODES.get(exc.status_code, "INTERNAL")
        msg = _tr(request, _DEFAULT_MESSAGES.get(code, _DEFAULT_MESSAGES["INTERNAL"]))
        return error_response(code, exc.status_code, msg, headers=getattr(exc, "headers", None))

    @app.exception_handler(Exception)
    async def _unhandled(request: Request, exc: Exception) -> JSONResponse:
        log.error(
            "unhandled_error",
            path=request.url.path,
            method=request.method,
            error_type=type(exc).__name__,
        )
        return error_response("INTERNAL", 500, _tr(request, _DEFAULT_MESSAGES["INTERNAL"]))
