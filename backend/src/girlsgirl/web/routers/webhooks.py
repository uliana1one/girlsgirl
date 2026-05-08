from __future__ import annotations

import logging
from typing import Any

from fastapi import APIRouter, Depends

from girlsgirl.infra.protocols import MailerProtocol, SignerProtocol
from girlsgirl.services.notifications import (
    build_feedback_email,
    build_new_account_email,
    build_provider_email,
    build_request_email,
    build_verification_email,
    is_provider_enrollment,
    is_verification_submission,
)
from girlsgirl.settings import Settings
from girlsgirl.web.deps import mailer, require_webhook_secret, settings, signer

logger = logging.getLogger(__name__)

router = APIRouter(dependencies=[Depends(require_webhook_secret)])


def _record(payload: dict[str, Any], key: str = "record") -> dict[str, Any]:
    record = payload.get(key)
    if not isinstance(record, dict):
        return {}
    return record


@router.post("/feedback")
def feedback(
    payload: dict[str, Any],
    m: MailerProtocol = Depends(mailer),
    s: Settings = Depends(settings),
) -> dict:
    record = _record(payload)
    msg_preview = (record.get("message") or "")[:80]
    logger.info(
        "webhook.feedback: received keys=%s message_len=%s",
        sorted(record.keys()),
        len(record.get("message") or ""),
    )
    built = build_feedback_email(record)
    if built is None:
        logger.info(
            "webhook.feedback: no outbound email (empty message or invalid record); preview=%r",
            msg_preview,
        )
        return {"ok": True}
    subject, html = built
    admin = str(s.admin_email).strip()
    logger.info(
        "webhook.feedback: sending mail subject=%r to=%r html_len=%s",
        subject,
        admin if admin else "(blank ADMIN_EMAIL)",
        len(html),
    )
    m.send(to=str(s.admin_email), subject=subject, html=html)
    logger.info("webhook.feedback: mailer.send finished ok")
    return {"ok": True}


@router.post("/request")
def request(
    payload: dict[str, Any],
    m: MailerProtocol = Depends(mailer),
    s: Settings = Depends(settings),
) -> dict:
    built = build_request_email(_record(payload))
    if built is not None:
        subject, html = built
        m.send(to=str(s.admin_email), subject=subject, html=html)
    return {"ok": True}


@router.post("/profile-insert")
def profile_insert(
    payload: dict[str, Any],
    m: MailerProtocol = Depends(mailer),
    s: Settings = Depends(settings),
) -> dict:
    """Notify admin when a new ``profiles`` row is created (new account)."""

    rec = _record(payload)
    logger.info(
        "webhook.profile_insert: keys=%s admin_email_set=%s",
        sorted(rec.keys()),
        bool(str(s.admin_email).strip()),
    )
    built = build_new_account_email(rec)
    if built is not None:
        subject, html = built
        m.send(to=str(s.admin_email), subject=subject, html=html)
        logger.info("webhook.profile_insert: mailer.send finished ok")
    else:
        logger.info("webhook.profile_insert: no email built (missing id?)")
    return {"ok": True}


@router.post("/profile")
def profile(
    payload: dict[str, Any],
    m: MailerProtocol = Depends(mailer),
    sig: SignerProtocol = Depends(signer),
    s: Settings = Depends(settings),
) -> dict:
    """Notify admin when a profile transitions into 'verification submitted' or
    'provider signup'. Both branches are independent and may fire on the same row.
    """

    record = _record(payload)
    old_record = _record(payload, key="old_record")
    ver_submit = is_verification_submission(record, old_record)
    provider_enroll = is_provider_enrollment(record, old_record)
    logger.info(
        "webhook.profile: verification_submission=%s provider_enrollment=%s",
        ver_submit,
        provider_enroll,
    )

    if ver_submit:
        signed_url: str | None = None
        path = (record.get("verification_video_path") or "").strip()
        if path:
            try:
                signed_url = sig.create_signed_verification_url(
                    path=path, ttl_seconds=s.signed_url_ttl_seconds
                )
            except Exception:
                signed_url = None
        subject, html = build_verification_email(record, signed_video_url=signed_url)
        m.send(to=str(s.admin_email), subject=subject, html=html)
        logger.info("webhook.profile: verification email sent")

    if provider_enroll:
        subject, html = build_provider_email(record)
        m.send(to=str(s.admin_email), subject=subject, html=html)
        logger.info("webhook.profile: provider enrollment email sent")

    return {"ok": True}


@router.post("/match")
def match(payload: dict[str, Any]) -> dict:
    return {"ok": True}


__all__ = ["router"]
