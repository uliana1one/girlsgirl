from __future__ import annotations

from typing import Protocol
from uuid import UUID

from girlsgirl.domain.enums import RequestStatus, VerificationStatus
from girlsgirl.domain.models import Match, Profile, Request


class SupabaseGatewayProtocol(Protocol):
    def get_profile(self, profile_id: UUID) -> Profile | None: ...

    def list_pending_verifications(self) -> list[Profile]: ...

    def set_verification_status(
        self,
        *,
        profile_id: UUID,
        status: VerificationStatus,
        reason: str | None,
        actor: UUID,
    ) -> None: ...

    def list_open_requests(self) -> list[Request]: ...

    def list_verified_providers(self) -> list[Profile]: ...

    def create_match(
        self, *, request_id: UUID, provider_id: UUID, note: str | None, actor: UUID
    ) -> Match: ...

    def set_request_status(
        self, *, request_id: UUID, status: RequestStatus, actor: UUID
    ) -> None: ...

    def create_audit_event(
        self, *, actor: UUID, action: str, target_table: str, target_id: UUID, payload: dict | None
    ) -> None: ...

    def fetch_analytics_summary(self) -> dict[str, dict[str, int]]: ...


class MailerProtocol(Protocol):
    def send(self, *, to: str, subject: str, html: str) -> None: ...


class SignerProtocol(Protocol):
    def create_signed_verification_url(self, *, path: str, ttl_seconds: int) -> str: ...


__all__ = ["MailerProtocol", "SignerProtocol", "SupabaseGatewayProtocol"]
