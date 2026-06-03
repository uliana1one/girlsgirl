from __future__ import annotations

import pytest

from girlsgirl.domain.enums import JobRole, JobStatus
from girlsgirl.domain.job_transitions import can_transition


@pytest.mark.parametrize(
    ("from_status", "to_status", "role", "expected"),
    [
        (JobStatus.PUBLISHED, JobStatus.MATCHED, JobRole.ADMIN, True),
        (JobStatus.PUBLISHED, JobStatus.MATCHED, JobRole.CLIENT, False),
        (JobStatus.PUBLISHED, JobStatus.CANCELLED, JobRole.CLIENT, True),
        (JobStatus.MATCHED, JobStatus.COMPLETED, JobRole.ADMIN, True),
        (JobStatus.PUBLISHED, JobStatus.COMPLETED, JobRole.ADMIN, False),
        (JobStatus.DRAFT, JobStatus.PUBLISHED, JobRole.CLIENT, True),
    ],
)
def test_can_transition(
    from_status: JobStatus,
    to_status: JobStatus,
    role: JobRole,
    expected: bool,
) -> None:
    assert can_transition(from_status=from_status, to_status=to_status, role=role) is expected
