from __future__ import annotations

from datetime import UTC, datetime

from girlsgirl.shared.time import utcnow


def test_utcnow_is_timezone_aware_utc() -> None:
    now = utcnow()
    assert isinstance(now, datetime)
    assert now.tzinfo is not None
    assert now.utcoffset() == UTC.utcoffset(now)
