from __future__ import annotations

from girlsgirl.domain.models import Profile, Request
from girlsgirl.services.notifications import (
    build_feedback_email,
    build_match_email,
    build_new_account_email,
    build_provider_email,
    build_request_email,
    build_verification_email,
    is_provider_enrollment,
    is_verification_submission,
)


def test_feedback_email_drops_blank_message() -> None:
    assert build_feedback_email({"message": "   "}) is None


def test_feedback_email_includes_message_and_page_url() -> None:
    res = build_feedback_email({"message": "hi <there>", "page_url": "/dashboard"})
    assert res is not None
    subject, html = res
    assert subject == "New feedback"
    assert "hi &lt;there&gt;" in html
    assert "/dashboard" in html


def test_request_email_drops_blank_title() -> None:
    assert build_request_email({"title": "", "description": "x"}) is None


def test_request_email_includes_budget_and_user_id() -> None:
    res = build_request_email(
        {
            "title": "Need a logo",
            "description": "ASAP",
            "budget": "$200",
            "user_id": "abc-123",
        }
    )
    assert res is not None
    subject, html = res
    assert subject == "New request: Need a logo"
    assert "Need a logo" in html
    assert "$200" in html
    assert "abc-123" in html


def test_is_verification_submission_only_fires_on_new_path_and_pending() -> None:
    new = {"verification_video_path": "uid/v.webm", "verification_status": "pending"}
    old_no_path = {"verification_video_path": None}
    old_same_path = {"verification_video_path": "uid/v.webm"}

    assert is_verification_submission(new, old_no_path) is True
    assert is_verification_submission(new, old_same_path) is False

    not_pending = {"verification_video_path": "uid/v.webm", "verification_status": "verified"}
    assert is_verification_submission(not_pending, old_no_path) is False

    blank_path = {"verification_video_path": "   ", "verification_status": "pending"}
    assert is_verification_submission(blank_path, old_no_path) is False


def test_is_provider_enrollment_detects_false_to_true_transition() -> None:
    assert is_provider_enrollment({"is_provider": True}, {"is_provider": False}) is True
    assert is_provider_enrollment({"is_provider": True}, {"is_provider": True}) is False
    assert is_provider_enrollment({"is_provider": False}, {"is_provider": False}) is False
    # Missing old key counts as previously-not-provider:
    assert is_provider_enrollment({"is_provider": True}, {}) is True


def test_verification_email_with_signed_url_includes_link() -> None:
    record = {
        "id": "00000000-0000-0000-0000-0000000000c1",
        "full_name": "Ada Lovelace",
        "verification_words": "apple banana cherry",
    }
    subject, html = build_verification_email(record, signed_video_url="https://signed/x")
    assert subject == "Verification submitted: Ada Lovelace"
    assert "Ada Lovelace" in html
    assert "apple banana cherry" in html
    assert "https://signed/x" in html
    assert "Watch the verification video" in html


def test_verification_email_without_signed_url_falls_back_gracefully() -> None:
    _, html = build_verification_email({"full_name": ""}, signed_video_url=None)
    assert "(no name on file)" in html
    assert "No signed video URL" in html


def test_provider_email_includes_skills_and_description() -> None:
    record = {
        "id": "00000000-0000-0000-0000-0000000000c2",
        "full_name": "Mae Jemison",
        "provider_skills": "tutor, mentor",
        "provider_description": "10 years of experience",
    }
    subject, html = build_provider_email(record)
    assert subject == "Provider signup: Mae Jemison"
    assert "tutor, mentor" in html
    assert "10 years of experience" in html


def test_new_account_email_requires_id() -> None:
    assert build_new_account_email({}) is None
    assert build_new_account_email({"full_name": "Only"}) is None


def test_new_account_email_includes_core_fields() -> None:
    res = build_new_account_email(
        {
            "id": "00000000-0000-0000-0000-0000000000aa",
            "full_name": "Jane",
            "verification_status": "pending",
            "created_at": "2026-01-01T00:00:00Z",
        }
    )
    assert res is not None
    subject, html = res
    assert subject == "New account: Jane"
    assert "Jane" in html
    assert "00000000-0000-0000-0000-0000000000aa" in html
    assert "pending" in html
    assert "2026-01-01" in html


def test_match_email_includes_job_details() -> None:
    from uuid import uuid4

    provider = Profile(id=uuid4(), full_name="Sara Chen", is_provider=True)
    request = Request(
        id=uuid4(),
        user_id=uuid4(),
        title="Deep clean my flat",
        description="3-bed, needs hoovering and kitchen scrub.",
        city="London",
        budget="£80",
    )
    subject, html = build_match_email(provider, request, dashboard_url="https://app.example.com")
    assert subject == "New job match: Deep clean my flat"
    assert "Sara Chen" in html
    assert "Deep clean my flat" in html
    assert "3-bed" in html
    assert "London" in html
    assert "£80" in html
    assert "https://app.example.com" in html


def test_match_email_graceful_without_optional_fields() -> None:
    from uuid import uuid4

    provider = Profile(id=uuid4())
    request = Request(id=uuid4(), user_id=uuid4(), title="Help needed", description="")
    subject, html = build_match_email(provider, request)
    assert "Help needed" in subject
    assert "there" in html  # fallback greeting when no full_name


def test_new_account_email_no_name_uses_id_prefix_in_subject() -> None:
    res = build_new_account_email({"id": "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee"})
    assert res is not None
    subject, _html = res
    assert subject.startswith("New account: aaaaaaaa...")
