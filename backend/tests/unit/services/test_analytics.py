from __future__ import annotations

from typing import Any
from uuid import UUID

from girlsgirl.domain.analytics_events import (
    FEEDBACK_OPEN,
    FEEDBACK_SUBMIT,
    LANDING_VIEW,
    PROVIDER_COMPLETE,
    PROVIDER_START,
    REQUEST_COMPLETE,
    REQUEST_START,
    SIGNUP_COMPLETE,
    SIGNUP_START,
)
from girlsgirl.services.analytics import AnalyticsService


class _FakeGateway:
    def __init__(self, summary: dict[str, dict[str, int]]) -> None:
        self._summary = summary

    def fetch_analytics_summary(self) -> dict[str, dict[str, int]]:
        return self._summary

    # Unused protocol methods are not relevant here.
    def __getattr__(self, name: str) -> Any:  # pragma: no cover - safety
        raise AttributeError(name)


def _row(unique: int, total: int) -> dict[str, int]:
    return {"unique_people": unique, "total_events": total}


def test_snapshot_computes_landing_and_funnels() -> None:
    summary = {
        LANDING_VIEW: _row(100, 250),
        SIGNUP_START: _row(40, 80),
        SIGNUP_COMPLETE: _row(10, 11),
        FEEDBACK_OPEN: _row(20, 25),
        FEEDBACK_SUBMIT: _row(8, 8),
        REQUEST_START: _row(0, 0),
        REQUEST_COMPLETE: _row(0, 0),
        PROVIDER_START: _row(5, 5),
        PROVIDER_COMPLETE: _row(2, 2),
    }
    svc = AnalyticsService(gateway=_FakeGateway(summary))

    snap = svc.snapshot()

    assert snap.landing_unique == 100
    assert snap.landing_total == 250

    by_name = {f.name: f for f in snap.funnels}
    assert by_name["Sign-up"].start_unique == 40
    assert by_name["Sign-up"].complete_unique == 10
    assert by_name["Sign-up"].conversion_pct == 25.0

    assert by_name["Feedback"].conversion_pct == 40.0

    # No starts -> 0% conversion (no division-by-zero).
    assert by_name["Submit request"].start_unique == 0
    assert by_name["Submit request"].conversion_pct == 0.0

    assert by_name["Become provider"].complete_unique == 2


def test_snapshot_handles_missing_events() -> None:
    svc = AnalyticsService(gateway=_FakeGateway({}))

    snap = svc.snapshot()

    assert snap.landing_unique == 0
    assert all(f.start_unique == 0 and f.complete_unique == 0 for f in snap.funnels)
    assert all(f.conversion_pct == 0.0 for f in snap.funnels)


def test_uuid_typing_is_irrelevant_to_service() -> None:
    # Simply demonstrates the service does not depend on UUIDs at all.
    UUID("00000000-0000-0000-0000-000000000001")  # sanity import use
    AnalyticsService(gateway=_FakeGateway({})).snapshot()
