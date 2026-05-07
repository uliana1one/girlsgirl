from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends

from girlsgirl.infra.protocols import MailerProtocol
from girlsgirl.settings import Settings
from girlsgirl.web.deps import mailer, require_webhook_secret, settings

router = APIRouter(dependencies=[Depends(require_webhook_secret)])


def _record(payload: dict[str, Any]) -> dict[str, Any]:
    record = payload.get("record")
    if not isinstance(record, dict):
        return {}
    return record


@router.post("/feedback")
def feedback(
    payload: dict[str, Any],
    m: MailerProtocol = Depends(mailer),
    s: Settings = Depends(settings),
) -> dict:
    rec = _record(payload)
    msg = (rec.get("message") or "").strip()
    page_url = rec.get("page_url") or ""
    if msg:
        m.send(to=str(s.admin_email), subject="New feedback", html=f"<p>{msg}</p><p>{page_url}</p>")
    return {"ok": True}


@router.post("/request")
def request(
    payload: dict[str, Any],
    m: MailerProtocol = Depends(mailer),
    s: Settings = Depends(settings),
) -> dict:
    rec = _record(payload)
    title = (rec.get("title") or "").strip()
    desc = (rec.get("description") or "").strip()
    if title:
        m.send(
            to=str(s.admin_email),
            subject=f"New request: {title}",
            html=f"<p><strong>{title}</strong></p><p>{desc}</p>",
        )
    return {"ok": True}


@router.post("/match")
def match(payload: dict[str, Any]) -> dict:
    # Kept minimal for MVP; can be extended to notify requester/provider by email.
    return {"ok": True}


__all__ = ["router"]
