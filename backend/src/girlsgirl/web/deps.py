from __future__ import annotations

from functools import lru_cache

from fastapi import Depends, Header, Request

from girlsgirl.auth.admin import current_admin as _current_admin
from girlsgirl.auth.jwt import AuthenticatedUser
from girlsgirl.auth.webhook import verify_webhook_secret
from girlsgirl.infra.mailer import GmailSmtpMailer, ResendMailer
from girlsgirl.infra.protocols import MailerProtocol, SignerProtocol, SupabaseGatewayProtocol
from girlsgirl.infra.signer import SupabaseSigner
from girlsgirl.infra.supabase_gateway import SupabaseGateway
from girlsgirl.services.analytics import AnalyticsService
from girlsgirl.services.job import JobService
from girlsgirl.services.matching import MatchService
from girlsgirl.services.verification import VerificationService
from girlsgirl.settings import Settings, get_settings


def settings() -> Settings:
    return get_settings()


@lru_cache
def _gateway_singleton() -> SupabaseGatewayProtocol:
    s = get_settings()
    return SupabaseGateway(url=str(s.supabase_url), service_role_key=s.supabase_service_role_key)


def gateway() -> SupabaseGatewayProtocol:
    return _gateway_singleton()


@lru_cache
def _signer_singleton() -> SignerProtocol:
    s = get_settings()
    return SupabaseSigner(url=str(s.supabase_url), service_role_key=s.supabase_service_role_key)


def signer() -> SignerProtocol:
    return _signer_singleton()


@lru_cache
def _mailer_singleton() -> MailerProtocol:
    s = get_settings()
    if s.gmail_address and s.gmail_app_password and s.gmail_app_password.strip():
        return GmailSmtpMailer(address=str(s.gmail_address), app_password=s.gmail_app_password)
    if s.resend_api_key and s.email_from:
        return ResendMailer(api_key=s.resend_api_key, email_from=str(s.email_from))
    return ResendMailer(api_key="", email_from=str(s.admin_email))


def mailer() -> MailerProtocol:
    return _mailer_singleton()


def verification_service(
    s: Settings = Depends(settings),
    g: SupabaseGatewayProtocol = Depends(gateway),
    sig: SignerProtocol = Depends(signer),
) -> VerificationService:
    return VerificationService(
        gateway=g,
        signer=sig,
        signed_url_ttl_seconds=s.signed_url_ttl_seconds,
    )


def job_service(g: SupabaseGatewayProtocol = Depends(gateway)) -> JobService:
    return JobService(gateway=g)


def match_service(
    s: Settings = Depends(settings),
    g: SupabaseGatewayProtocol = Depends(gateway),
    jobs: JobService = Depends(job_service),
    m: MailerProtocol = Depends(mailer),
) -> MatchService:
    return MatchService(
        gateway=g,
        jobs=jobs,
        mailer=m,
        frontend_url=str(s.frontend_url).rstrip("/") if s.frontend_url else "",
    )


def analytics_service(g: SupabaseGatewayProtocol = Depends(gateway)) -> AnalyticsService:
    return AnalyticsService(gateway=g)


def current_admin(
    request: Request,
    s: Settings = Depends(settings),
    g: SupabaseGatewayProtocol = Depends(gateway),
) -> AuthenticatedUser:
    return _current_admin(
        request=request,
        jwt_secret=s.supabase_jwt_secret,
        supabase_url=str(s.supabase_url),
        gateway=g,
    )


def require_webhook_secret(
    x_webhook_secret: str | None = Header(default=None),
    s: Settings = Depends(settings),
) -> None:
    verify_webhook_secret(x_webhook_secret=x_webhook_secret, expected=s.webhook_secret)


__all__ = [
    "analytics_service",
    "current_admin",
    "gateway",
    "job_service",
    "mailer",
    "match_service",
    "require_webhook_secret",
    "settings",
    "signer",
    "verification_service",
]
