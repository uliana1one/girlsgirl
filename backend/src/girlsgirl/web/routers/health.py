from __future__ import annotations

from fastapi import APIRouter, Depends

from girlsgirl.settings import Settings
from girlsgirl.web.deps import settings

router = APIRouter()


@router.get("/healthz")
def healthz() -> dict:
    return {"ok": True}


@router.get("/mail-status")
def mail_status(s: Settings = Depends(settings)) -> dict:
    """Non-secret hint for production debugging: is outbound mail configured?"""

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


__all__ = ["router"]
