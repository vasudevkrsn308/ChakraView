"""Application settings, read from environment variables (and the repo-root .env in development).

Variable names and meaning: ARCHITECTURE.md §9 and .env.example. Secrets never have real defaults.
"""

from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, SecretStr, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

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
    redis_url: str = "redis://localhost:6379/0"

    session_secret_pepper: SecretStr = SecretStr("")
    csrf_secret: SecretStr = SecretStr("")
    cors_origins: list[str] = Field(default_factory=list)

    ai_provider: Literal["anthropic"] = "anthropic"
    anthropic_api_key: SecretStr = SecretStr("")
    ai_model_analysis: str = "claude-sonnet-5-5"
    ai_model_fast: str = "claude-haiku-5-5"
    ai_daily_spend_cap_usd: float = 5.0

    safe_browsing_api_key: SecretStr = SecretStr("")
    urlhaus_auth_key: SecretStr = SecretStr("")
    virustotal_api_key: SecretStr = SecretStr("")
    hibp_api_key: SecretStr = SecretStr("")

    # Rate limiting: "redis" in every deployed environment; "memory" only for local dev/tests.
    rate_limit_backend: Literal["redis", "memory"] = "redis"
    # Trust X-Forwarded-For only when the API sits behind our own proxy (the Next.js app).
    trust_forwarded_for: bool = True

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
        }

    @model_validator(mode="after")
    def _production_guards(self) -> "Settings":
        if self.is_production:
            if self.demo_mode:
                raise ValueError("DEMO_MODE must be false in production")
            if self.rate_limit_backend != "redis":
                raise ValueError("RATE_LIMIT_BACKEND must be 'redis' in production")
            for name in ("session_secret_pepper", "csrf_secret"):
                if len(getattr(self, name).get_secret_value()) < 32:
                    raise ValueError(f"{name.upper()} must be set (>= 32 chars) in production")
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()
