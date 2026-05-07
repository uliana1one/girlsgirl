from __future__ import annotations

from girlsgirl.domain.enums import RequestStatus, VerificationStatus


def test_enums_are_strings() -> None:
    assert VerificationStatus.PENDING.value == "pending"
    assert RequestStatus.MATCHED.value == "matched"
