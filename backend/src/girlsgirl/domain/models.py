from __future__ import annotations

from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel, Field

from girlsgirl.domain.enums import JobStatus, PricingType, VerificationStatus


class Profile(BaseModel):
    id: UUID
    full_name: str | None = None
    verification_status: VerificationStatus = VerificationStatus.PENDING
    verification_video_path: str | None = None
    verification_words: str | None = None
    is_provider: bool = False
    provider_skills: str | None = None
    provider_description: str | None = None
    provider_city: str | None = None
    is_admin: bool = False


class Request(BaseModel):
    id: UUID
    user_id: UUID
    title: str
    description: str
    city: str | None = None
    budget: str | None = None
    category_id: UUID | None = None
    pricing_type: PricingType = PricingType.HOURLY
    scheduled_starts_at: datetime | None = None
    scheduled_ends_at: datetime | None = None
    status: JobStatus = JobStatus.PUBLISHED
    created_at: datetime | None = None


class JobEvent(BaseModel):
    id: UUID
    job_id: UUID
    from_status: JobStatus | None = None
    to_status: JobStatus
    actor_id: UUID
    payload: dict[str, Any] | None = Field(default=None)
    created_at: datetime | None = None


class Match(BaseModel):
    id: UUID
    request_id: UUID
    provider_id: UUID
    note: str | None = None
    created_at: datetime | None = None


class Feedback(BaseModel):
    id: UUID
    user_id: UUID | None = None
    message: str
    page_url: str | None = None
    created_at: datetime | None = None


class AuditEvent(BaseModel):
    actor: UUID
    action: str
    target_table: str
    target_id: UUID
    payload: dict[str, Any] | None = Field(default=None)


__all__ = ["AuditEvent", "Feedback", "JobEvent", "Match", "Profile", "Request"]
