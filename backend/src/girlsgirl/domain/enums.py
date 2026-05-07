from __future__ import annotations

from enum import StrEnum


class VerificationStatus(StrEnum):
    PENDING = "pending"
    VERIFIED = "verified"
    REJECTED = "rejected"


class RequestStatus(StrEnum):
    PENDING = "pending"
    MATCHED = "matched"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class AuditAction(StrEnum):
    APPROVE_VERIFICATION = "approve_verification"
    REJECT_VERIFICATION = "reject_verification"
    CREATE_MATCH = "create_match"


__all__ = ["AuditAction", "RequestStatus", "VerificationStatus"]
