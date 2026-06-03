from __future__ import annotations

from uuid import UUID, uuid4

import pytest
from _fakes import FakeGateway

from girlsgirl.domain.enums import AuditAction, JobStatus
from girlsgirl.domain.errors import NotFound
from girlsgirl.domain.models import Profile, Request
from girlsgirl.services.matching import MatchService

ADMIN_ID = UUID("00000000-0000-0000-0000-0000000000aa")
PROVIDER_ID = UUID("00000000-0000-0000-0000-0000000000bb")
USER_ID = UUID("00000000-0000-0000-0000-0000000000cc")


def _request(rid: UUID | None = None) -> Request:
    return Request(
        id=rid or uuid4(),
        user_id=USER_ID,
        title="Help me",
        description="please",
    )


def test_lists_open_requests_and_providers() -> None:
    gw = FakeGateway()
    gw.open_requests = [_request()]
    gw.verified_providers = [Profile(id=PROVIDER_ID, is_provider=True)]
    svc = MatchService(gateway=gw)
    assert len(svc.list_open_requests()) == 1
    assert len(svc.list_verified_providers()) == 1


def test_create_match_writes_match_status_and_audit() -> None:
    gw = FakeGateway()
    req = _request()
    gw.open_requests = [req]
    gw.requests_by_id[req.id] = req
    svc = MatchService(gateway=gw)

    svc.create_match(request_id=req.id, provider_id=PROVIDER_ID, note="vetted", actor=ADMIN_ID)

    assert len(gw.matches) == 1
    assert gw.matches[0].provider_id == PROVIDER_ID

    assert gw.set_request_status_calls[-1]["status"] == JobStatus.MATCHED
    assert len(gw.job_events) == 1
    assert gw.job_events[-1].to_status == JobStatus.MATCHED
    assert gw.set_request_status_calls[-1]["request_id"] == req.id

    audit = gw.audit_events[-1]
    assert audit["action"] == AuditAction.CREATE_MATCH.value
    assert audit["payload"] == {
        "request_id": str(req.id),
        "provider_id": str(PROVIDER_ID),
    }


def test_ensure_request_exists_passes_for_open_request() -> None:
    gw = FakeGateway()
    req = _request()
    gw.open_requests = [req]
    gw.requests_by_id[req.id] = req
    MatchService(gateway=gw).ensure_request_exists(request_id=req.id)


def test_ensure_request_exists_raises_for_unknown_request() -> None:
    svc = MatchService(gateway=FakeGateway())
    with pytest.raises(NotFound):
        svc.ensure_request_exists(request_id=uuid4())
