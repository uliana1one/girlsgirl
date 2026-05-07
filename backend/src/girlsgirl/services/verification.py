from __future__ import annotations

from uuid import UUID

from girlsgirl.domain.enums import AuditAction, VerificationStatus
from girlsgirl.domain.errors import Forbidden, NotFound
from girlsgirl.infra.protocols import SignerProtocol, SupabaseGatewayProtocol


class VerificationService:
    def __init__(
        self,
        *,
        gateway: SupabaseGatewayProtocol,
        signer: SignerProtocol,
        signed_url_ttl_seconds: int,
    ):
        self._gateway = gateway
        self._signer = signer
        self._ttl = signed_url_ttl_seconds

    def list_pending(self) -> list[dict]:
        rows: list[dict] = []
        for profile in self._gateway.list_pending_verifications():
            signed_url = None
            if profile.verification_video_path:
                signed_url = self._signer.create_signed_verification_url(
                    path=profile.verification_video_path,
                    ttl_seconds=self._ttl,
                )
            rows.append(
                {
                    "profile": profile,
                    "signed_url": signed_url,
                }
            )
        return rows

    def approve(self, *, profile_id: UUID, actor: UUID) -> None:
        profile = self._gateway.get_profile(profile_id)
        if not profile:
            raise NotFound("profile not found")
        if profile.verification_status != VerificationStatus.PENDING:
            raise Forbidden("verification decision already made")
        self._gateway.set_verification_status(
            profile_id=profile_id, status=VerificationStatus.VERIFIED, reason=None, actor=actor
        )
        self._gateway.create_audit_event(
            actor=actor,
            action=AuditAction.APPROVE_VERIFICATION.value,
            target_table="profiles",
            target_id=profile_id,
            payload=None,
        )

    def reject(self, *, profile_id: UUID, actor: UUID, reason: str | None) -> None:
        profile = self._gateway.get_profile(profile_id)
        if not profile:
            raise NotFound("profile not found")
        if profile.verification_status != VerificationStatus.PENDING:
            raise Forbidden("verification decision already made")
        self._gateway.set_verification_status(
            profile_id=profile_id, status=VerificationStatus.REJECTED, reason=reason, actor=actor
        )
        self._gateway.create_audit_event(
            actor=actor,
            action=AuditAction.REJECT_VERIFICATION.value,
            target_table="profiles",
            target_id=profile_id,
            payload={"reason": reason} if reason else None,
        )


__all__ = ["VerificationService"]
