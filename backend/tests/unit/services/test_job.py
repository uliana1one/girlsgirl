from __future__ import annotations

from uuid import UUID, uuid4

import pytest
from _fakes import FakeGateway

from girlsgirl.domain.enums import JobRole, JobStatus
from girlsgirl.domain.errors import InvalidTransition, NotFound
from girlsgirl.domain.models import Request
from girlsgirl.services.job import JobService

ADMIN_ID = UUID("00000000-0000-0000-0000-0000000000aa")
USER_ID = UUID("00000000-0000-0000-0000-0000000000cc")


def _published_request() -> Request:
    rid = uuid4()
    req = Request(
        id=rid,
        user_id=USER_ID,
        title="Help",
        description="please",
        status=JobStatus.PUBLISHED,
    )
    return req


def test_transition_writes_status_and_job_event() -> None:
    gw = FakeGateway()
    req = _published_request()
    gw.open_requests = [req]
    gw.requests_by_id[req.id] = req
    svc = JobService(gateway=gw)

    svc.transition(
        request_id=req.id,
        to_status=JobStatus.CANCELLED,
        actor=USER_ID,
        role=JobRole.CLIENT,
    )

    assert gw.set_request_status_calls[-1]["status"] == JobStatus.CANCELLED
    assert gw.job_events[-1].from_status == JobStatus.PUBLISHED
    assert gw.job_events[-1].to_status == JobStatus.CANCELLED


def test_invalid_transition_raises() -> None:
    gw = FakeGateway()
    req = _published_request()
    gw.requests_by_id[req.id] = req
    svc = JobService(gateway=gw)

    with pytest.raises(InvalidTransition):
        svc.transition(
            request_id=req.id,
            to_status=JobStatus.COMPLETED,
            actor=USER_ID,
            role=JobRole.CLIENT,
        )


def test_get_request_not_found() -> None:
    with pytest.raises(NotFound):
        JobService(gateway=FakeGateway()).get_request(request_id=uuid4())
