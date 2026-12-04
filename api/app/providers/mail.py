"""Outgoing email (ARCHITECTURE.md §9: MAIL_PROVIDER). One function, three transports.

- console: logs the message (development only).
- outbox:  writes one JSON file per message to api/.outbox/ (development and E2E only).
- resend:  sends via Resend's REST API (https://resend.com/docs/api-reference/emails/send-email).
Production is forced to "resend" by Settings.
"""

import json
import time
from pathlib import Path

import httpx

from app.core.config import get_settings
from app.core.ids import uuid7
from app.core.logging import log

OUTBOX = Path(__file__).resolve().parents[2] / ".outbox"
RESEND_URL = "https://api.resend.com/emails"


class MailError(RuntimeError):
    pass


async def send_email(
    *, to: str, subject: str, text: str, html: str, idempotency_key: str | None = None
) -> None:
    s = get_settings()
    if s.mail_provider == "resend":
        key = s.resend_api_key.get_secret_value()
        if not key:
            raise MailError("RESEND_API_KEY is not configured")
        headers = {"Authorization": f"Bearer {key}"}
        if idempotency_key:
            headers["Idempotency-Key"] = idempotency_key[:256]
        async with httpx.AsyncClient(timeout=httpx.Timeout(10.0, connect=5.0)) as client:
            r = await client.post(
                RESEND_URL,
                headers=headers,
                json={
                    "from": s.mail_from,
                    "to": [to],
                    "subject": subject,
                    "text": text,
                    "html": html,
                },
            )
        if r.status_code >= 300:
            # Never log the recipient or body; the provider's error name is enough to debug.
            log.error("mail_send_failed", provider="resend", status=r.status_code)
            raise MailError(f"Resend returned HTTP {r.status_code}")
        log.info("mail_sent", provider="resend")
        return

    if s.is_production:  # defence in depth; Settings already refuses this
        raise MailError("non-production mail provider in production")

    if s.mail_provider == "outbox":
        OUTBOX.mkdir(exist_ok=True)
        path = OUTBOX / f"{int(time.time() * 1000)}-{uuid7()}.json"
        path.write_text(
            json.dumps({"to": to, "subject": subject, "text": text, "html": html}), encoding="utf-8"
        )
        log.info("mail_outbox", file=path.name)
        return

    # console (development): print so a developer can follow the link locally.
    banner = f"--- EMAIL (dev console, not sent) ---\nTo: {to}\nSubject: {subject}"
    print(f"\n{banner}\n\n{text}\n--- END EMAIL ---\n")
