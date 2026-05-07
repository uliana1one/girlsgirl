from __future__ import annotations

from pathlib import Path
from uuid import UUID

from fastapi import APIRouter, Depends, Form
from fastapi.responses import HTMLResponse, RedirectResponse
from jinja2 import Environment, FileSystemLoader, select_autoescape

from girlsgirl.auth.jwt import AuthenticatedUser
from girlsgirl.services.verification import VerificationService
from girlsgirl.web.deps import current_admin, verification_service

router = APIRouter()

_TEMPLATE_DIR = Path(__file__).resolve().parent.parent / "templates"
_env = Environment(
    loader=FileSystemLoader(str(_TEMPLATE_DIR)),
    autoescape=select_autoescape(enabled_extensions=("html",)),
)


@router.get("/queue", response_class=HTMLResponse)
def queue(
    admin: AuthenticatedUser = Depends(current_admin),
    svc: VerificationService = Depends(verification_service),
) -> str:
    tmpl = _env.get_template("queue.html")
    return tmpl.render(pending=svc.list_pending(), admin=admin)


@router.post("/verify/{profile_id}/approve")
def approve(
    profile_id: UUID,
    admin: AuthenticatedUser = Depends(current_admin),
    svc: VerificationService = Depends(verification_service),
) -> RedirectResponse:
    svc.approve(profile_id=profile_id, actor=admin.sub)
    return RedirectResponse(url="/admin/queue", status_code=303)


@router.post("/verify/{profile_id}/reject")
def reject(
    profile_id: UUID,
    reason: str | None = Form(default=None),
    admin: AuthenticatedUser = Depends(current_admin),
    svc: VerificationService = Depends(verification_service),
) -> RedirectResponse:
    svc.reject(profile_id=profile_id, actor=admin.sub, reason=reason)
    return RedirectResponse(url="/admin/queue", status_code=303)


__all__ = ["router"]

