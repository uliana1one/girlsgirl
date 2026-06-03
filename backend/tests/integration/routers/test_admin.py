from __future__ import annotations

from uuid import UUID, uuid4

from girlsgirl.domain.enums import JobStatus, VerificationStatus
from girlsgirl.domain.models import Profile, Request

PROFILE_ID = UUID("00000000-0000-0000-0000-0000000000c1")
PROVIDER_ID = UUID("00000000-0000-0000-0000-0000000000bb")
USER_ID = UUID("00000000-0000-0000-0000-0000000000cc")


def test_queue_renders_pending_and_open_requests(client_factory, fakes) -> None:  # type: ignore[no-untyped-def]
    gw = fakes["gateway"]
    gw.profiles[PROFILE_ID] = Profile(
        id=PROFILE_ID,
        full_name="Ada",
        verification_video_path=f"{PROFILE_ID}/v.webm",
        verification_words="apple banana cherry",
    )
    open_req = Request(
        id=uuid4(),
        user_id=USER_ID,
        title="Need help",
        description="please",
        status=JobStatus.PUBLISHED,
    )
    gw.open_requests = [open_req]
    gw.requests_by_id[open_req.id] = open_req
    gw.verified_providers = [Profile(id=PROVIDER_ID, full_name="Mae", is_provider=True)]

    client = client_factory()
    resp = client.get("/admin/queue")
    assert resp.status_code == 200
    body = resp.text
    assert "Ada" in body
    assert "apple banana cherry" in body
    assert "Need help" in body
    assert "Mae" in body
    # Funnel section is always present even with empty analytics.
    assert "Funnel" in body


def test_queue_requires_admin(client_factory) -> None:  # type: ignore[no-untyped-def]
    client = client_factory(admin=False)
    resp = client.get("/admin/queue")
    assert resp.status_code == 401


def test_approve_verification_redirects_and_audits(client_factory, fakes) -> None:  # type: ignore[no-untyped-def]
    gw = fakes["gateway"]
    gw.profiles[PROFILE_ID] = Profile(id=PROFILE_ID)
    client = client_factory()

    resp = client.post(f"/admin/verify/{PROFILE_ID}/approve", follow_redirects=False)
    assert resp.status_code == 303
    assert resp.headers["location"] == "/admin/queue"
    assert gw.profiles[PROFILE_ID].verification_status == VerificationStatus.VERIFIED
    assert gw.audit_events[-1]["action"] == "approve_verification"


def test_reject_verification_with_reason(client_factory, fakes) -> None:  # type: ignore[no-untyped-def]
    gw = fakes["gateway"]
    gw.profiles[PROFILE_ID] = Profile(id=PROFILE_ID)
    client = client_factory()

    resp = client.post(
        f"/admin/verify/{PROFILE_ID}/reject",
        data={"reason": "blurry video"},
        follow_redirects=False,
    )
    assert resp.status_code == 303
    assert gw.profiles[PROFILE_ID].verification_status == VerificationStatus.REJECTED
    assert gw.audit_events[-1]["payload"] == {"reason": "blurry video"}


def test_approval_pipeline_queue_then_approve_clears_pending_section(
    client_factory, fakes
) -> None:  # type: ignore[no-untyped-def]
    """End-to-end through the admin HTML: pending user appears, then is gone after approve."""
    gw = fakes["gateway"]
    gw.profiles[PROFILE_ID] = Profile(
        id=PROFILE_ID,
        full_name="Tina Pending",
        verification_video_path=f"{PROFILE_ID}/v.webm",
        verification_words="red green blue",
    )
    client = client_factory()
    before = client.get("/admin/queue")
    assert before.status_code == 200
    assert "Tina Pending" in before.text
    assert "red green blue" in before.text

    r = client.post(f"/admin/verify/{PROFILE_ID}/approve", follow_redirects=False)
    assert r.status_code == 303
    assert gw.profiles[PROFILE_ID].verification_status == VerificationStatus.VERIFIED
    assert gw.audit_events[-1]["action"] == "approve_verification"

    after = client.get("/admin/queue")
    assert after.status_code == 200
    assert "No pending verifications." in after.text


def test_create_match_endpoint(client_factory, fakes) -> None:  # type: ignore[no-untyped-def]
    gw = fakes["gateway"]
    open_req = Request(
        id=uuid4(),
        user_id=USER_ID,
        title="t",
        description="d",
        status=JobStatus.PUBLISHED,
    )
    gw.open_requests = [open_req]
    gw.requests_by_id[open_req.id] = open_req
    client = client_factory()

    resp = client.post(
        "/admin/match",
        data={"request_id": str(open_req.id), "provider_id": str(PROVIDER_ID), "note": "ok"},
        follow_redirects=False,
    )
    assert resp.status_code == 303
    assert len(gw.matches) == 1
    assert gw.matches[0].request_id == open_req.id
    assert gw.audit_events[-1]["action"] == "create_match"


def test_create_match_unknown_request_returns_404(client_factory) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    resp = client.post(
        "/admin/match",
        data={"request_id": str(uuid4()), "provider_id": str(PROVIDER_ID)},
        follow_redirects=False,
    )
    assert resp.status_code == 404
