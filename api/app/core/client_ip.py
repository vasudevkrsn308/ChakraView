"""Who is calling: the one place that decides a request's client IP address.

Visitors reach the API through the web app's server (Next.js). Headers like X-Forwarded-For
come from the visitor and can say anything, so they are NEVER trusted. Instead the web app's
proxy.ts strips them and adds:
  x-cv-client-ip   the address taken from the hosting platform's trusted header
  x-cv-proxy-auth  a shared secret proving the header was set by our own web server
Only when the secret matches is x-cv-client-ip used. Otherwise the socket peer is used.
(Security review 2026-12-05: spoofed X-Forwarded-For bypassed per-IP rate limits.)
"""

import hmac
import ipaddress

from fastapi import Request

from app.core.config import get_settings

CLIENT_IP_HEADER = "x-cv-client-ip"
PROXY_AUTH_HEADER = "x-cv-proxy-auth"


def raw_client_ip(request: Request) -> str | None:
    secret = get_settings().proxy_shared_secret.get_secret_value()
    presented = request.headers.get(PROXY_AUTH_HEADER, "")
    if secret and presented and hmac.compare_digest(secret, presented):
        candidate = request.headers.get(CLIENT_IP_HEADER, "").strip()
        try:
            return str(ipaddress.ip_address(candidate))
        except ValueError:
            pass  # trusted proxy but no usable address: fall back to the socket peer
    return request.client.host if request.client else None
