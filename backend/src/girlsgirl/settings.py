from __future__ import annotations

from functools import lru_cache
from typing import Literal

from pydantic import AnyUrl, EmailStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    environment: Literal["dev", "staging", "prod"] = "dev"

    supabase_url: AnyUrl
    supabase_anon_key: str
    supabase_service_role_key: str
    supabase_jwt_secret: str

    webhook_secret: str

    resend_api_key: str | None = None
    email_from: EmailStr | None = None

    #: Optional Gmail SMTP (App Password). When set with ``gmail_app_password``,
    #: these take precedence over Resend for outbound mail.
    gmail_address: EmailStr | None = None
    gmail_app_password: str | None = None

    admin_email: EmailStr

    frontend_url: AnyUrl | None = None

    signed_url_ttl_seconds: int = 60


@lru_cache
def get_settings() -> Settings:
    # BaseSettings reads from environment at runtime; mypy doesn't model that.
    return Settings()  # type: ignore[call-arg]


__all__ = ["Settings", "get_settings"]
