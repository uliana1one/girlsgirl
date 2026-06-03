from __future__ import annotations

from girlsgirl.domain.enums import JobStatus, VerificationStatus


def test_enums_are_strings() -> None:
    assert VerificationStatus.PENDING.value == "pending"
    assert JobStatus.MATCHED.value == "matched"
    assert JobStatus.PUBLISHED.value == "published"
