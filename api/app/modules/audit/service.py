"""Append-only security audit events (DATABASE.md audit_events). Allow-listed metadata only."""

import ipaddress
import uuid
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.audit.models import AuditEvent

_ALLOWED_META = frozenset({"reason", "session_count", "role", "status", "scope"})


def ip_prefix(ip: str | None) -> str | None:
    """Truncate to /24 (IPv4) or /48 (IPv6): enough for security review, not tracking."""
    if not ip:
        return None
    try:
        addr = ipaddress.ip_address(ip)
    except ValueError:
        return None
    bits = 24 if addr.version == 4 else 48
    return str(ipaddress.ip_network(f"{addr}/{bits}", strict=False))


async def record(
    db: AsyncSession,
    event: str,
    *,
    actor_id: uuid.UUID | None = None,
    ip: str | None = None,
    ua_label: str | None = None,
    meta: dict[str, Any] | None = None,
) -> None:
    db.add(
        AuditEvent(
            actor_id=actor_id,
            event=event,
            ip_prefix=ip_prefix(ip),
            ua_label=ua_label,
            meta={k: v for k, v in (meta or {}).items() if k in _ALLOWED_META},
        )
    )
