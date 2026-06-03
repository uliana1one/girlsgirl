from __future__ import annotations

from enum import StrEnum


class VerificationStatus(StrEnum):
    PENDING = "pending"
    VERIFIED = "verified"
    REJECTED = "rejected"


class JobStatus(StrEnum):
    DRAFT = "draft"
    PUBLISHED = "published"
    MATCHED = "matched"
    SCHEDULED = "scheduled"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class JobRole(StrEnum):
    CLIENT = "client"
    PROVIDER = "provider"
    ADMIN = "admin"


class PricingType(StrEnum):
    HOURLY = "hourly"
    FIXED = "fixed"


# Backward-compatible alias used by older modules and tests.
RequestStatus = JobStatus


class AuditAction(StrEnum):
    APPROVE_VERIFICATION = "approve_verification"
    REJECT_VERIFICATION = "reject_verification"
    CREATE_MATCH = "create_match"


__all__ = [
    "AuditAction",
    "JobRole",
    "JobStatus",
    "PricingType",
    "RequestStatus",
    "VerificationStatus",
]
