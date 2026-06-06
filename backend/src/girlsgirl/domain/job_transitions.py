from __future__ import annotations

from girlsgirl.domain.enums import JobRole, JobStatus

# (from_status, to_status) -> roles allowed to perform the transition.
_ALLOWED: dict[tuple[JobStatus | None, JobStatus], frozenset[JobRole]] = {
    (JobStatus.DRAFT, JobStatus.PUBLISHED): frozenset({JobRole.CLIENT, JobRole.ADMIN}),
    (JobStatus.PUBLISHED, JobStatus.MATCHED): frozenset({JobRole.ADMIN}),
    (JobStatus.PUBLISHED, JobStatus.CANCELLED): frozenset({JobRole.CLIENT, JobRole.ADMIN}),
    (JobStatus.MATCHED, JobStatus.IN_PROGRESS): frozenset({JobRole.ADMIN, JobRole.PROVIDER}),
    (JobStatus.MATCHED, JobStatus.SCHEDULED): frozenset({JobRole.ADMIN}),
    (JobStatus.SCHEDULED, JobStatus.IN_PROGRESS): frozenset({JobRole.ADMIN, JobRole.PROVIDER}),
    (JobStatus.IN_PROGRESS, JobStatus.COMPLETED): frozenset(
        {JobRole.ADMIN, JobRole.CLIENT, JobRole.PROVIDER}
    ),
    (JobStatus.MATCHED, JobStatus.COMPLETED): frozenset({JobRole.ADMIN}),
    (JobStatus.MATCHED, JobStatus.CANCELLED): frozenset({JobRole.CLIENT, JobRole.ADMIN}),
    (JobStatus.SCHEDULED, JobStatus.CANCELLED): frozenset({JobRole.ADMIN}),
    (JobStatus.IN_PROGRESS, JobStatus.CANCELLED): frozenset({JobRole.ADMIN}),
}


def can_transition(
    *,
    from_status: JobStatus | None,
    to_status: JobStatus,
    role: JobRole,
) -> bool:
    allowed = _ALLOWED.get((from_status, to_status))
    if allowed is None:
        return False
    return role in allowed


__all__ = ["can_transition"]
