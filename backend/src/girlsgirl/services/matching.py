from __future__ import annotations

import logging
from uuid import UUID

from girlsgirl.domain.enums import AuditAction, JobRole, JobStatus
from girlsgirl.domain.errors import NotFound
from girlsgirl.domain.models import Match
from girlsgirl.infra.protocols import MailerProtocol, SupabaseGatewayProtocol
from girlsgirl.services.job import JobService
from girlsgirl.services.notifications import build_match_email

logger = logging.getLogger(__name__)


class MatchService:
    def __init__(
        self,
        *,
        gateway: SupabaseGatewayProtocol,
        jobs: JobService | None = None,
        mailer: MailerProtocol | None = None,
        frontend_url: str = "",
    ):
        self._gateway = gateway
        self._jobs = jobs or JobService(gateway=gateway)
        self._mailer = mailer
        self._frontend_url = frontend_url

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
        self._jobs.transition(
            request_id=request_id,
            to_status=JobStatus.MATCHED,
            actor=actor,
            role=JobRole.ADMIN,
            payload={"provider_id": str(provider_id), "match_id": str(match.id)},
        )
        self._gateway.create_audit_event(
            actor=actor,
            action=AuditAction.CREATE_MATCH.value,
            target_table="matches",
            target_id=match.id,
            payload={"request_id": str(request_id), "provider_id": str(provider_id)},
        )
        if self._mailer is not None:
            self._send_match_notification(match=match, request_id=request_id)

    def _send_match_notification(self, *, match: Match, request_id: UUID) -> None:
        try:
            provider = self._gateway.get_profile(match.provider_id)
            request = self._gateway.get_request(request_id=request_id)
            if provider is None or request is None:
                logger.warning("MatchService: cannot send match email — missing provider or request")
                return
            email = self._gateway.get_provider_email(match.provider_id)
            if not email:
                logger.warning("MatchService: cannot send match email — no email for provider %s", match.provider_id)
                return
            subject, html = build_match_email(provider, request, dashboard_url=self._frontend_url)
            self._mailer.send(to=email, subject=subject, html=html)
            logger.info("MatchService: match notification sent to provider %s", match.provider_id)
        except Exception:
            logger.warning("MatchService: failed to send match notification", exc_info=True)

    def ensure_request_exists(self, *, request_id: UUID) -> None:
        # The admin queue uses list_open_requests; this exists to guard POSTs.
        open_requests = {r.id for r in self._gateway.list_open_requests()}
        if request_id not in open_requests:
            raise NotFound("request not found or not open")


__all__ = ["MatchService"]
