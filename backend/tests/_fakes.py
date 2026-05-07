from __future__ import annotations

import os
import time
from typing import Any
from uuid import UUID, uuid4

import jwt

from girlsgirl.domain.enums import RequestStatus, VerificationStatus
from girlsgirl.domain.models import Match, Profile, Request


class FakeGateway:
    def __init__(self) -> None:
        self.profiles: dict[UUID, Profile] = {}
        self.open_requests: list[Request] = []
        self.verified_providers: list[Profile] = []
        self.matches: list[Match] = []
        self.verification_calls: list[dict[str, Any]] = []
        self.set_request_status_calls: list[dict[str, Any]] = []
        self.audit_events: list[dict[str, Any]] = []
        self.analytics: dict[str, dict[str, int]] = {}

    def get_profile(self, profile_id: UUID) -> Profile | None:
        return self.profiles.get(profile_id)

    def list_pending_verifications(self) -> list[Profile]:
        return [
            p for p in self.profiles.values() if p.verification_status == VerificationStatus.PENDING
        ]

    def set_verification_status(
        self,
        *,
        profile_id: UUID,
        status: VerificationStatus,
        reason: str | None,
        actor: UUID,
    ) -> None:
        self.verification_calls.append(
            {"profile_id": profile_id, "status": status, "reason": reason, "actor": actor}
        )
        if profile_id in self.profiles:
            self.profiles[profile_id] = self.profiles[profile_id].model_copy(
                update={"verification_status": status}
            )

    def list_open_requests(self) -> list[Request]:
        return list(self.open_requests)

    def list_verified_providers(self) -> list[Profile]:
        return list(self.verified_providers)

    def create_match(
        self, *, request_id: UUID, provider_id: UUID, note: str | None, actor: UUID
    ) -> Match:
        m = Match(id=uuid4(), request_id=request_id, provider_id=provider_id, note=note)
        self.matches.append(m)
        return m

    def set_request_status(self, *, request_id: UUID, status: RequestStatus, actor: UUID) -> None:
        self.set_request_status_calls.append(
            {"request_id": request_id, "status": status, "actor": actor}
        )

    def create_audit_event(
        self,
        *,
        actor: UUID,
        action: str,
        target_table: str,
        target_id: UUID,
        payload: dict | None,
    ) -> None:
        self.audit_events.append(
            {
                "actor": actor,
                "action": action,
                "target_table": target_table,
                "target_id": target_id,
                "payload": payload,
            }
        )

    def fetch_analytics_summary(self) -> dict[str, dict[str, int]]:
        return self.analytics


class FakeSigner:
    def __init__(self) -> None:
        self.calls: list[dict[str, Any]] = []

    def create_signed_verification_url(self, *, path: str, ttl_seconds: int) -> str:
        self.calls.append({"path": path, "ttl_seconds": ttl_seconds})
        return f"signed://{path}?ttl={ttl_seconds}"


class FakeMailer:
    def __init__(self) -> None:
        self.sent: list[dict[str, Any]] = []

    def send(self, *, to: str, subject: str, html: str) -> None:
        self.sent.append({"to": to, "subject": subject, "html": html})


JWT_SECRET = os.environ.get("SUPABASE_JWT_SECRET", "test-jwt-secret-please-do-not-reuse-32+bytes")


def make_jwt(
    *,
    sub: UUID | str,
    audience: str = "authenticated",
    secret: str = JWT_SECRET,
    email: str | None = "user@example.com",
    expires_in_seconds: int = 3600,
    exp_offset_seconds: int | None = None,
) -> str:
    """Build a Supabase-style JWT for tests.

    ``exp_offset_seconds`` is an absolute offset from now used for testing
    expiry — pass a negative value to produce an already-expired token.
    """
    if exp_offset_seconds is None:
        exp = int(time.time()) + expires_in_seconds
    else:
        exp = int(time.time()) + exp_offset_seconds
    payload: dict[str, Any] = {
        "sub": str(sub),
        "aud": audience,
        "exp": exp,
    }
    if email is not None:
        payload["email"] = email
    return jwt.encode(payload, secret, algorithm="HS256")


__all__ = [
    "JWT_SECRET",
    "FakeGateway",
    "FakeMailer",
    "FakeSigner",
    "make_jwt",
]
