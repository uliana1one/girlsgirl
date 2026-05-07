from __future__ import annotations

from dataclasses import dataclass

import httpx

from girlsgirl.infra.protocols import MailerProtocol


@dataclass(frozen=True)
class ResendMailer(MailerProtocol):
    api_key: str
    email_from: str

    def send(self, *, to: str, subject: str, html: str) -> None:
        if not self.api_key:
            return
        payload = {"from": self.email_from, "to": [to], "subject": subject, "html": html}
        headers = {"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"}
        with httpx.Client(timeout=10.0) as client:
            resp = client.post("https://api.resend.com/emails", json=payload, headers=headers)
            resp.raise_for_status()


__all__ = ["ResendMailer"]

