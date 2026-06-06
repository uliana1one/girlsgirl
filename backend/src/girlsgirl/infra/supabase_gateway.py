from __future__ import annotations

from dataclasses import dataclass
from typing import Any
from uuid import UUID

from supabase import Client, create_client

from girlsgirl.domain.enums import JobStatus, VerificationStatus
from girlsgirl.domain.models import JobEvent, Match, Profile, Request
from girlsgirl.infra.protocols import SupabaseGatewayProtocol


@dataclass(frozen=True)
class SupabaseGateway(SupabaseGatewayProtocol):
    url: str
    service_role_key: str

    def _client(self) -> Client:
        return create_client(self.url, self.service_role_key)

    def get_profile(self, profile_id: UUID) -> Profile | None:
        res = (
            self._client()
            .table("profiles")
            .select("*")
            .eq("id", str(profile_id))
            .limit(1)  # type: ignore[attr-defined]
            .execute()
        )
        rows = res.data or []
        if not rows:
            return None
        return Profile.model_validate(rows[0])

    def get_provider_email(self, provider_id: UUID) -> str | None:
        try:
            resp = self._client().auth.admin.get_user_by_id(str(provider_id))
            return (resp.user.email or "").strip() or None
        except Exception:
            return None

    def list_pending_verifications(self) -> list[Profile]:
        res = (
            self._client()
            .table("profiles")
            .select("*")
            .eq("verification_status", VerificationStatus.PENDING.value)
            .order("created_at", desc=True)
            .execute()
        )
        return [Profile.model_validate(r) for r in (res.data or [])]

    def set_verification_status(
        self,
        *,
        profile_id: UUID,
        status: VerificationStatus,
        reason: str | None,
        actor: UUID,
    ) -> None:
        payload: dict[str, Any] = {"verification_status": status.value}
        if reason is not None:
            payload["verification_rejection_reason"] = reason
        self._client().table("profiles").update(payload).eq("id", str(profile_id)).execute()

    def get_request(self, *, request_id: UUID) -> Request | None:
        res = (
            self._client()
            .table("requests")
            .select("*")
            .eq("id", str(request_id))
            .limit(1)  # type: ignore[attr-defined]
            .execute()
        )
        rows = res.data or []
        if not rows:
            return None
        return Request.model_validate(rows[0])

    def list_open_requests(self) -> list[Request]:
        res = (
            self._client()
            .table("requests")
            .select("*")
            .eq("status", JobStatus.PUBLISHED.value)
            .order("created_at", desc=True)
            .execute()
        )
        return [Request.model_validate(r) for r in (res.data or [])]

    def list_verified_providers(self) -> list[Profile]:
        res = (
            self._client()
            .table("profiles")
            .select("*")
            .eq("is_provider", True)
            .eq("verification_status", VerificationStatus.VERIFIED.value)
            .order("created_at", desc=True)
            .execute()
        )
        return [Profile.model_validate(r) for r in (res.data or [])]

    def create_match(
        self, *, request_id: UUID, provider_id: UUID, note: str | None, actor: UUID
    ) -> Match:
        payload: dict[str, Any] = {
            "request_id": str(request_id),
            "provider_id": str(provider_id),
            "note": note,
        }
        res = (
            self._client()
            .table("matches")
            .insert(payload)
            .select("*")
            .limit(1)  # type: ignore[attr-defined]
            .execute()
        )
        rows = res.data or []
        if not rows:
            raise RuntimeError("match insert returned no rows")
        return Match.model_validate(rows[0])

    def set_request_status(self, *, request_id: UUID, status: JobStatus, actor: UUID) -> None:
        _ = actor  # actor recorded in job_events via create_job_event
        (
            self._client()
            .table("requests")
            .update({"status": status.value})
            .eq("id", str(request_id))
            .execute()
        )

    def create_job_event(
        self,
        *,
        job_id: UUID,
        from_status: JobStatus | None,
        to_status: JobStatus,
        actor_id: UUID,
        payload: dict | None,
    ) -> JobEvent:
        row: dict[str, Any] = {
            "job_id": str(job_id),
            "from_status": from_status.value if from_status is not None else None,
            "to_status": to_status.value,
            "actor_id": str(actor_id),
            "payload": payload,
        }
        res = (
            self._client()
            .table("job_events")
            .insert(row)
            .select("*")
            .limit(1)  # type: ignore[attr-defined]
            .execute()
        )
        rows = res.data or []
        if not rows:
            raise RuntimeError("job_events insert returned no rows")
        return JobEvent.model_validate(rows[0])

    def create_audit_event(
        self, *, actor: UUID, action: str, target_table: str, target_id: UUID, payload: dict | None
    ) -> None:
        event = {
            "actor": str(actor),
            "action": action,
            "target_table": target_table,
            "target_id": str(target_id),
            "payload": payload,
        }
        self._client().table("admin_audit").insert(event).execute()

    def fetch_analytics_summary(self) -> dict[str, dict[str, int]]:
        res = self._client().table("analytics_summary").select("*").execute()
        out: dict[str, dict[str, int]] = {}
        for raw in res.data or []:
            row: dict[str, Any] = dict(raw) if isinstance(raw, dict) else {}
            name = str(row.get("event_name") or "")
            if not name:
                continue
            out[name] = {
                "unique_people": int(row.get("unique_people") or 0),
                "total_events": int(row.get("total_events") or 0),
            }
        return out


__all__ = ["SupabaseGateway"]
