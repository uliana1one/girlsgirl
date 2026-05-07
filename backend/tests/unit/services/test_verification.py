from __future__ import annotations

from uuid import UUID

import pytest
from _fakes import FakeGateway, FakeSigner

from girlsgirl.domain.enums import AuditAction, VerificationStatus
from girlsgirl.domain.errors import Forbidden, NotFound
from girlsgirl.domain.models import Profile
from girlsgirl.services.verification import VerificationService

PROFILE_ID = UUID("00000000-0000-0000-0000-0000000000c1")
ADMIN_ID = UUID("00000000-0000-0000-0000-0000000000aa")


def _service(gw: FakeGateway, signer: FakeSigner) -> VerificationService:
    return VerificationService(gateway=gw, signer=signer, signed_url_ttl_seconds=60)


def test_list_pending_returns_signed_urls() -> None:
    gw = FakeGateway()
    gw.profiles[PROFILE_ID] = Profile(id=PROFILE_ID, verification_video_path=f"{PROFILE_ID}/v.webm")
    signer = FakeSigner()
    rows = _service(gw, signer).list_pending()
    assert len(rows) == 1
    assert rows[0]["signed_url"].startswith(f"signed://{PROFILE_ID}/v.webm")
    assert signer.calls[0]["ttl_seconds"] == 60


def test_list_pending_with_no_video_returns_none_url() -> None:
    gw = FakeGateway()
    gw.profiles[PROFILE_ID] = Profile(id=PROFILE_ID)
    rows = _service(gw, FakeSigner()).list_pending()
    assert rows[0]["signed_url"] is None


def test_approve_verifies_and_audits() -> None:
    gw = FakeGateway()
    gw.profiles[PROFILE_ID] = Profile(id=PROFILE_ID)
    _service(gw, FakeSigner()).approve(profile_id=PROFILE_ID, actor=ADMIN_ID)

    assert gw.verification_calls[-1]["status"] == VerificationStatus.VERIFIED
    audit = gw.audit_events[-1]
    assert audit["action"] == AuditAction.APPROVE_VERIFICATION.value
    assert audit["target_table"] == "profiles"
    assert audit["target_id"] == PROFILE_ID


def test_reject_with_reason_audits_payload() -> None:
    gw = FakeGateway()
    gw.profiles[PROFILE_ID] = Profile(id=PROFILE_ID)
    _service(gw, FakeSigner()).reject(profile_id=PROFILE_ID, actor=ADMIN_ID, reason="bad audio")

    assert gw.verification_calls[-1]["status"] == VerificationStatus.REJECTED
    audit = gw.audit_events[-1]
    assert audit["action"] == AuditAction.REJECT_VERIFICATION.value
    assert audit["payload"] == {"reason": "bad audio"}


def test_reject_without_reason_has_no_payload() -> None:
    gw = FakeGateway()
    gw.profiles[PROFILE_ID] = Profile(id=PROFILE_ID)
    _service(gw, FakeSigner()).reject(profile_id=PROFILE_ID, actor=ADMIN_ID, reason=None)
    assert gw.audit_events[-1]["payload"] is None


def test_approve_unknown_profile_raises_not_found() -> None:
    with pytest.raises(NotFound):
        _service(FakeGateway(), FakeSigner()).approve(profile_id=PROFILE_ID, actor=ADMIN_ID)


def test_reject_unknown_profile_raises_not_found() -> None:
    with pytest.raises(NotFound):
        _service(FakeGateway(), FakeSigner()).reject(
            profile_id=PROFILE_ID, actor=ADMIN_ID, reason=None
        )


def test_approve_already_decided_is_forbidden() -> None:
    gw = FakeGateway()
    gw.profiles[PROFILE_ID] = Profile(
        id=PROFILE_ID, verification_status=VerificationStatus.VERIFIED
    )
    with pytest.raises(Forbidden):
        _service(gw, FakeSigner()).approve(profile_id=PROFILE_ID, actor=ADMIN_ID)


def test_reject_already_decided_is_forbidden() -> None:
    gw = FakeGateway()
    gw.profiles[PROFILE_ID] = Profile(
        id=PROFILE_ID, verification_status=VerificationStatus.REJECTED
    )
    with pytest.raises(Forbidden):
        _service(gw, FakeSigner()).reject(profile_id=PROFILE_ID, actor=ADMIN_ID, reason=None)
