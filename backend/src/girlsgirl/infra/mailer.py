from __future__ import annotations

import logging
import smtplib
from dataclasses import dataclass
from email.message import EmailMessage

import httpx

from girlsgirl.infra.protocols import MailerProtocol

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class ResendMailer(MailerProtocol):
    api_key: str
    email_from: str

    def send(self, *, to: str, subject: str, html: str) -> None:
        if not self.api_key:
            logger.warning(
                "mailer.resend: skipped send (no API key; configure Resend or Gmail in backend env)"
            )
            return
        logger.info("mailer.resend: sending subject=%r to=%r", subject, to)
        payload = {"from": self.email_from, "to": [to], "subject": subject, "html": html}
        headers = {"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"}
        try:
            with httpx.Client(timeout=10.0) as client:
                resp = client.post("https://api.resend.com/emails", json=payload, headers=headers)
                resp.raise_for_status()
        except Exception:
            logger.exception("mailer.resend: send failed subject=%r", subject)
            raise
        logger.info("mailer.resend: sent ok subject=%r", subject)


@dataclass(frozen=True)
class GmailSmtpMailer(MailerProtocol):
    """Send via Gmail SMTP using an [App Password](https://support.google.com/accounts/answer/185833).

    ``address`` is the full Gmail address used for SMTP AUTH and as the From header.
    """

    address: str
    app_password: str

    def send(self, *, to: str, subject: str, html: str) -> None:
        secret = self.app_password.replace(" ", "").strip()
        if not secret:
            logger.warning("mailer.gmail: skipped send (empty app password after strip)")
            return
        logger.info("mailer.gmail: sending subject=%r to=%r from=%r", subject, to, self.address)
        msg = EmailMessage()
        msg["Subject"] = subject
        msg["From"] = self.address
        msg["To"] = to
        msg.set_content("This message is best viewed in an HTML-capable email client.")
        msg.add_alternative(html, subtype="html")

        try:
            with smtplib.SMTP("smtp.gmail.com", 587, timeout=30) as smtp:
                smtp.starttls()
                smtp.login(self.address, secret)
                smtp.send_message(msg)
        except Exception:
            logger.exception("mailer.gmail: send failed subject=%r", subject)
            raise
        logger.info("mailer.gmail: sent ok subject=%r", subject)


__all__ = ["GmailSmtpMailer", "ResendMailer"]
