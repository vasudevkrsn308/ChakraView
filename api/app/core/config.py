"""Application settings, read from environment variables (and the repo-root .env in development).

Variable names and meaning: ARCHITECTURE.md §9 and .env.example. Secrets never have real defaults.
"""

from functools import lru_cache
from pathlib import Path
from typing import Annotated, Literal
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from pydantic import Field, SecretStr, field_validator, model_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

REPO_ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(REPO_ROOT / ".env",),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_env: Literal["development", "test", "staging", "production"] = "development"
    app_base_url: str = "http://localhost:3000"
    demo_mode: bool = False

    database_url: str = "postgresql+asyncpg://chakraview:change-me@localhost:5432/chakraview"
    # Direct (non-pooled) connection for migrations; Neon provides DATABASE_URL_UNPOOLED.
    database_url_unpooled: str | None = None
    redis_url: str = "redis://localhost:6379/0"

    session_secret_pepper: SecretStr = SecretStr("")
    csrf_secret: SecretStr = SecretStr("")
    cors_origins: Annotated[list[str], NoDecode] = Field(default_factory=list)

    @field_validator("cors_origins", mode="before")
    @classmethod
    def _split_origins(cls, v: object) -> object:
        """Accept "a,b" (as in .env.example) as well as a JSON list."""
        if isinstance(v, str):
            s = v.strip()
            if s.startswith("["):
                import json

                return json.loads(s)
            return [o.strip() for o in s.split(",") if o.strip()]
        return v

    ai_provider: Literal["anthropic"] = "anthropic"
    anthropic_api_key: SecretStr = SecretStr("")
    ai_model_analysis: str = "claude-sonnet-5-5"
    ai_model_fast: str = "claude-haiku-5-5"
    ai_daily_spend_cap_usd: float = 5.0

    safe_browsing_api_key: SecretStr = SecretStr("")
    urlhaus_auth_key: SecretStr = SecretStr("")
    virustotal_api_key: SecretStr = SecretStr("")
    hibp_api_key: SecretStr = SecretStr("")

    # Email: "console" logs messages (dev), "outbox" writes JSON files to api/.outbox (dev/E2E),
    # "resend" sends for real. Production requires "resend".
    mail_provider: Literal["console", "outbox", "resend"] = "console"
    resend_api_key: SecretStr = SecretStr("")
    mail_from: str = "ChakraView <onboarding@resend.dev>"

    # Upstash Redis over HTTPS (REST). Used when RATE_LIMIT_BACKEND=upstash.
    upstash_redis_rest_url: str | None = None
    upstash_redis_rest_token: SecretStr = SecretStr("")

    # Rate limiting: "redis" (TCP) or "upstash" (REST) when deployed; "memory" only for dev/tests.
    rate_limit_backend: Literal["redis", "upstash", "memory"] = "redis"
    # Test-only: multiplies every limit (E2E creates many accounts from one IP). Must be 1 in prod.
    rate_limit_multiplier: int = Field(default=1, ge=1, le=1000)
    # Shared secret the web app's proxy.ts sends with the visitor's real IP (see client_ip.py).
    # Never trust X-Forwarded-For directly: visitors can set it to anything.
    proxy_shared_secret: SecretStr = SecretStr("")

    @property
    def database_is_pooled(self) -> bool:
        return "-pooler." in (urlsplit(self.database_url).hostname or "")

    @property
    def async_database_url(self) -> str:
        return self._to_async(self.database_url)

    @property
    def async_migration_url(self) -> str:
        """Migrations need a direct connection (Neon: schema changes not via the pooler)."""
        return self._to_async(self.database_url_unpooled or self.database_url)

    @staticmethod
    def _to_async(url: str) -> str:
        """DATABASE_URL in the form SQLAlchemy's asyncpg driver needs.

        Hosted Postgres (e.g. Neon) hands out `postgresql://...?sslmode=require&channel_binding=...`.
        asyncpg wants the `postgresql+asyncpg://` scheme and takes SSL as a connect argument,
        so libpq-only query parameters are removed here and reported via `database_requires_ssl`.
        """
        parts = urlsplit(url)
        scheme = parts.scheme
        if scheme in ("postgres", "postgresql"):
            scheme = "postgresql+asyncpg"
        query = [
            (k, v)
            for k, v in parse_qsl(parts.query)
            if k not in ("sslmode", "channel_binding", "sslrootcert")
        ]
        return urlunsplit((scheme, parts.netloc, parts.path, urlencode(query), ""))

    @property
    def database_requires_ssl(self) -> bool:
        params = dict(parse_qsl(urlsplit(self.database_url).query))
        mode = params.get("sslmode", "")
        host = urlsplit(self.database_url).hostname or ""
        return mode in ("require", "verify-ca", "verify-full") or host.endswith(".neon.tech")

    @property
    def is_production(self) -> bool:
        return self.app_env == "production"

    def provider_configured(self) -> dict[str, bool]:
        """Which external providers have credentials. Values are never exposed, only presence."""
        return {
            "anthropic": bool(self.anthropic_api_key.get_secret_value()),
            "google_safe_browsing": bool(self.safe_browsing_api_key.get_secret_value()),
            "urlhaus": bool(self.urlhaus_auth_key.get_secret_value()),
            "virustotal": bool(self.virustotal_api_key.get_secret_value()),
            "hibp": bool(self.hibp_api_key.get_secret_value()),
            "resend": bool(self.resend_api_key.get_secret_value()),
        }

    @model_validator(mode="after")
    def _production_guards(self) -> "Settings":
        if self.is_production:
            if self.demo_mode:
                raise ValueError("DEMO_MODE must be false in production")
            if self.mail_provider != "resend" or not self.resend_api_key.get_secret_value():
                raise ValueError(
                    "MAIL_PROVIDER=resend and RESEND_API_KEY are required in production"
                )
            if self.rate_limit_multiplier != 1:
                raise ValueError("RATE_LIMIT_MULTIPLIER must be 1 in production")
            if self.rate_limit_backend == "memory":
                raise ValueError("RATE_LIMIT_BACKEND must be 'redis' or 'upstash' in production")
            for name in ("session_secret_pepper", "csrf_secret", "proxy_shared_secret"):
                if len(getattr(self, name).get_secret_value()) < 32:
                    raise ValueError(f"{name.upper()} must be set (>= 32 chars) in production")
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()
