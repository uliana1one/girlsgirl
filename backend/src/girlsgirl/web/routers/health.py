from __future__ import annotations

from fastapi import APIRouter, Depends

from girlsgirl.settings import Settings
from girlsgirl.web.deps import settings

router = APIRouter()


def _mail_summary(s: Settings) -> dict[str, bool | str]:
    """Non-secret outbound-mail hints for production debugging."""

    if s.gmail_address and s.gmail_app_password and s.gmail_app_password.strip():
        transport = "gmail"
    elif s.resend_api_key and s.email_from:
        transport = "resend"
    else:
        transport = "none"
    return {
        "transport": transport,
        "can_send": transport != "none",
        "admin_email_configured": bool(str(s.admin_email).strip()),
    }


def _health_payload(s: Settings) -> dict:
    return {
        "ok": True,
        "version": 2,
        "mail": _mail_summary(s),
    }


@router.get("/healthz")
def healthz(s: Settings = Depends(settings)) -> dict:
    return _health_payload(s)


@router.get("/api/healthz")
def healthz_under_api_prefix(s: Settings = Depends(settings)) -> dict:
    """Same as /healthz — some Vercel setups only route /api/* to this function."""

    return _health_payload(s)


@router.get("/mail-status")
@router.get("/api/mail-status")
def mail_status(s: Settings = Depends(settings)) -> dict:
    return _mail_summary(s)


__all__ = ["router"]
