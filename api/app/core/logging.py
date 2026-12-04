"""Structured JSON logging with redaction (ARCHITECTURE.md §7.6-7.7).

Never log request bodies of analysis/auth endpoints. The redaction processor is a safety net,
not permission to pass sensitive values to the logger.
"""

import logging
import sys
from collections.abc import MutableMapping
from typing import Any, cast

import structlog

SENSITIVE_KEYS = frozenset(
    {
        "authorization", "cookie", "set-cookie", "password", "new_password", "current_password",
        "token", "otp", "pin", "secret", "api_key", "text", "message", "body", "email",
    }
)  # fmt: skip


def _redact(value: Any) -> Any:
    if isinstance(value, dict):
        items = cast(dict[Any, Any], value).items()
        return {
            k: ("[REDACTED]" if str(k).lower() in SENSITIVE_KEYS else _redact(v)) for k, v in items
        }
    if isinstance(value, list | tuple):
        return [_redact(v) for v in cast(list[Any] | tuple[Any, ...], value)]
    return value


def redact_processor(
    _logger: Any, _method: str, event_dict: MutableMapping[str, Any]
) -> MutableMapping[str, Any]:
    for key in list(event_dict):
        if key.lower() in SENSITIVE_KEYS:
            event_dict[key] = "[REDACTED]"
        else:
            event_dict[key] = _redact(event_dict[key])
    return event_dict


def configure_logging(level: str = "INFO", json: bool = True) -> None:
    logging.basicConfig(format="%(message)s", stream=sys.stdout, level=level)
    renderer: Any = structlog.processors.JSONRenderer() if json else structlog.dev.ConsoleRenderer()
    structlog.configure(
        processors=[
            structlog.contextvars.merge_contextvars,
            structlog.processors.add_log_level,
            structlog.processors.TimeStamper(fmt="iso", utc=True),
            redact_processor,
            renderer,
        ],
        wrapper_class=structlog.make_filtering_bound_logger(logging.getLevelNamesMapping()[level]),
        cache_logger_on_first_use=True,
    )


log = structlog.get_logger("chakraview")
