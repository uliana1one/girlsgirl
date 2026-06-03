from __future__ import annotations

from typing import Any
from uuid import UUID

from girlsgirl.domain.enums import JobRole, JobStatus
from girlsgirl.domain.errors import InvalidTransition, NotFound
from girlsgirl.domain.job_transitions import can_transition
from girlsgirl.domain.models import Request
from girlsgirl.infra.protocols import SupabaseGatewayProtocol


class JobService:
    def __init__(self, *, gateway: SupabaseGatewayProtocol):
        self._gateway = gateway

    def get_request(self, *, request_id: UUID) -> Request:
        req = self._gateway.get_request(request_id=request_id)
        if req is None:
            raise NotFound("request not found")
        return req

    def transition(
        self,
        *,
        request_id: UUID,
        to_status: JobStatus,
        actor: UUID,
        role: JobRole,
        payload: dict[str, Any] | None = None,
    ) -> Request:
        req = self.get_request(request_id=request_id)
        from_status = req.status
        if not can_transition(from_status=from_status, to_status=to_status, role=role):
            raise InvalidTransition(
                f"cannot transition from {from_status.value} to {to_status.value} as {role.value}"
            )
        self._gateway.set_request_status(request_id=request_id, status=to_status, actor=actor)
        self._gateway.create_job_event(
            job_id=request_id,
            from_status=from_status,
            to_status=to_status,
            actor_id=actor,
            payload=payload,
        )
        return req.model_copy(update={"status": to_status})

    def cancel(self, *, request_id: UUID, actor: UUID, role: JobRole) -> Request:
        return self.transition(
            request_id=request_id,
            to_status=JobStatus.CANCELLED,
            actor=actor,
            role=role,
        )

    def complete(self, *, request_id: UUID, actor: UUID, role: JobRole) -> Request:
        return self.transition(
            request_id=request_id,
            to_status=JobStatus.COMPLETED,
            actor=actor,
            role=role,
        )


__all__ = ["JobService"]
