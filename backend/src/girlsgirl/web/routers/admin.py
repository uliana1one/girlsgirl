from __future__ import annotations

from pathlib import Path
from uuid import UUID

from fastapi import APIRouter, Depends, Form
from fastapi.responses import HTMLResponse, RedirectResponse
from jinja2 import Environment, FileSystemLoader, select_autoescape

from girlsgirl.auth.jwt import AuthenticatedUser
from girlsgirl.services.analytics import AnalyticsService
from girlsgirl.services.matching import MatchService
from girlsgirl.services.verification import VerificationService
from girlsgirl.settings import Settings
from girlsgirl.web.deps import (
    analytics_service,
    current_admin,
    match_service,
    verification_service,
)
from girlsgirl.web.deps import (
    settings as settings_dep,
)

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
    match: MatchService = Depends(match_service),
    analytics: AnalyticsService = Depends(analytics_service),
    cfg: Settings = Depends(settings_dep),
) -> str:
    tmpl = _env.get_template("queue.html")
    frontend_base = str(cfg.frontend_url).rstrip("/") if cfg.frontend_url else ""
    return tmpl.render(
        pending=svc.list_pending(),
        requests=match.list_open_requests(),
        providers=match.list_verified_providers(),
        analytics=analytics.snapshot(),
        admin=admin,
        frontend_base=frontend_base,
    )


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


@router.post("/match")
def create_match(
    request_id: UUID = Form(),
    provider_id: UUID = Form(),
    note: str | None = Form(default=None),
    admin: AuthenticatedUser = Depends(current_admin),
    svc: MatchService = Depends(match_service),
) -> RedirectResponse:
    svc.ensure_request_exists(request_id=request_id)
    svc.create_match(request_id=request_id, provider_id=provider_id, note=note, actor=admin.sub)
    return RedirectResponse(url="/admin/queue", status_code=303)


__all__ = ["router"]
