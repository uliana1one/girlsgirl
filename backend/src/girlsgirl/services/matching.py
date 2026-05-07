from __future__ import annotations

from uuid import UUID

from girlsgirl.domain.enums import AuditAction, RequestStatus
from girlsgirl.domain.errors import NotFound
from girlsgirl.infra.protocols import SupabaseGatewayProtocol


class MatchService:
    def __init__(self, *, gateway: SupabaseGatewayProtocol):
        self._gateway = gateway

    def list_open_requests(self) -> list:
        return self._gateway.list_open_requests()

    def list_verified_providers(self) -> list:
        return self._gateway.list_verified_providers()

    def create_match(
        self, *, request_id: UUID, provider_id: UUID, note: str | None, actor: UUID
    ) -> None:
        match = self._gateway.create_match(
            request_id=request_id, provider_id=provider_id, note=note, actor=actor
        )
        self._gateway.set_request_status(
            request_id=request_id, status=RequestStatus.MATCHED, actor=actor
        )
        self._gateway.create_audit_event(
            actor=actor,
            action=AuditAction.CREATE_MATCH.value,
            target_table="matches",
            target_id=match.id,
            payload={"request_id": str(request_id), "provider_id": str(provider_id)},
        )

    def ensure_request_exists(self, *, request_id: UUID) -> None:
        # The admin queue uses list_open_requests; this exists to guard POSTs.
        open_requests = {r.id for r in self._gateway.list_open_requests()}
        if request_id not in open_requests:
            raise NotFound("request not found or not open")


__all__ = ["MatchService"]
