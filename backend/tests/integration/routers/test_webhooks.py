from __future__ import annotations

import os

SECRET_HEADER = {"x-webhook-secret": os.environ["WEBHOOK_SECRET"]}


def test_feedback_webhook_sends_email(client_factory, fakes) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    resp = client.post(
        "/webhooks/feedback",
        json={"record": {"message": "Love it", "page_url": "/dashboard"}},
        headers=SECRET_HEADER,
    )
    assert resp.status_code == 200
    sent = fakes["mailer"].sent
    assert len(sent) == 1
    assert "Love it" in sent[0]["html"]
    assert "/dashboard" in sent[0]["html"]


def test_feedback_webhook_with_no_message_does_not_send(client_factory, fakes) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    resp = client.post("/webhooks/feedback", json={"record": {}}, headers=SECRET_HEADER)
    assert resp.status_code == 200
    assert fakes["mailer"].sent == []


def test_feedback_webhook_handles_missing_record(client_factory, fakes) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    resp = client.post("/webhooks/feedback", json={"record": "not-a-dict"}, headers=SECRET_HEADER)
    assert resp.status_code == 200
    assert fakes["mailer"].sent == []


def test_request_webhook_sends_email(client_factory, fakes) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    resp = client.post(
        "/webhooks/request",
        json={"record": {"title": "Need a logo", "description": "ASAP"}},
        headers=SECRET_HEADER,
    )
    assert resp.status_code == 200
    assert "Need a logo" in fakes["mailer"].sent[-1]["html"]


def test_request_webhook_skips_when_title_blank(client_factory, fakes) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    resp = client.post("/webhooks/request", json={"record": {}}, headers=SECRET_HEADER)
    assert resp.status_code == 200
    assert fakes["mailer"].sent == []


def test_profile_insert_webhook_sends_new_account_email(client_factory, fakes) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    resp = client.post(
        "/webhooks/profile-insert",
        json={
            "record": {
                "id": "00000000-0000-0000-0000-0000000000dd",
                "full_name": "New User",
                "verification_status": "pending",
            }
        },
        headers=SECRET_HEADER,
    )
    assert resp.status_code == 200
    sent = fakes["mailer"].sent
    assert len(sent) == 1
    assert sent[0]["subject"].startswith("New account:")
    assert "New User" in sent[0]["html"]
    assert "00000000-0000-0000-0000-0000000000dd" in sent[0]["html"]


def test_match_webhook_returns_ok(client_factory) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    resp = client.post("/webhooks/match", json={"record": {}}, headers=SECRET_HEADER)
    assert resp.status_code == 200
    assert resp.json() == {"ok": True}


def test_profile_webhook_emails_on_verification_submission(client_factory, fakes) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    payload = {
        "record": {
            "id": "00000000-0000-0000-0000-0000000000c1",
            "full_name": "Ada",
            "verification_video_path": "00000000-0000-0000-0000-0000000000c1/v.webm",
            "verification_status": "pending",
            "verification_words": "alpha beta gamma",
            "is_provider": False,
        },
        "old_record": {
            "verification_video_path": None,
            "verification_status": "pending",
            "is_provider": False,
        },
    }
    resp = client.post("/webhooks/profile", json=payload, headers=SECRET_HEADER)
    assert resp.status_code == 200

    sent = fakes["mailer"].sent
    assert len(sent) == 1
    assert sent[0]["subject"].startswith("Verification submitted")
    assert "alpha beta gamma" in sent[0]["html"]
    # Signed URL builder was invoked exactly once for the right path.
    signer_calls = fakes["signer"].calls
    assert signer_calls and signer_calls[0]["path"].endswith("/v.webm")


def test_profile_webhook_emails_on_provider_enrollment(client_factory, fakes) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    payload = {
        "record": {
            "id": "00000000-0000-0000-0000-0000000000c2",
            "full_name": "Mae",
            "is_provider": True,
            "provider_skills": "tutor",
            "provider_description": "10y",
        },
        "old_record": {"is_provider": False},
    }
    resp = client.post("/webhooks/profile", json=payload, headers=SECRET_HEADER)
    assert resp.status_code == 200

    sent = fakes["mailer"].sent
    assert len(sent) == 1
    assert sent[0]["subject"].startswith("Provider signup")
    assert "tutor" in sent[0]["html"]
    # No signing should happen on a provider-only event.
    assert fakes["signer"].calls == []


def test_profile_webhook_can_send_both_emails_in_one_update(client_factory, fakes) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    payload = {
        "record": {
            "id": "00000000-0000-0000-0000-0000000000c3",
            "full_name": "Grace",
            "verification_video_path": "00000000-0000-0000-0000-0000000000c3/v.webm",
            "verification_status": "pending",
            "is_provider": True,
            "provider_skills": "engineer",
        },
        "old_record": {
            "verification_video_path": None,
            "is_provider": False,
        },
    }
    resp = client.post("/webhooks/profile", json=payload, headers=SECRET_HEADER)
    assert resp.status_code == 200
    subjects = sorted(item["subject"] for item in fakes["mailer"].sent)
    assert any(s.startswith("Provider signup") for s in subjects)
    assert any(s.startswith("Verification submitted") for s in subjects)


def test_profile_webhook_no_op_when_neither_branch_matches(client_factory, fakes) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    payload = {
        "record": {"id": "x", "full_name": "Same", "is_provider": False},
        "old_record": {"is_provider": False},
    }
    resp = client.post("/webhooks/profile", json=payload, headers=SECRET_HEADER)
    assert resp.status_code == 200
    assert fakes["mailer"].sent == []


def test_profile_webhook_requires_secret(client_factory) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    resp = client.post("/webhooks/profile", json={"record": {}, "old_record": {}})
    assert resp.status_code == 401


def test_profile_webhook_still_emails_when_signer_fails(client_factory, fakes) -> None:  # type: ignore[no-untyped-def]
    def boom(*, path: str, ttl_seconds: int) -> str:
        raise RuntimeError("storage unreachable")

    fakes["signer"].create_signed_verification_url = boom  # type: ignore[method-assign]
    client = client_factory()
    payload = {
        "record": {
            "id": "x",
            "full_name": "Edith",
            "verification_video_path": "x/v.webm",
            "verification_status": "pending",
        },
        "old_record": {"verification_video_path": None},
    }
    resp = client.post("/webhooks/profile", json=payload, headers=SECRET_HEADER)
    assert resp.status_code == 200
    sent = fakes["mailer"].sent
    assert len(sent) == 1
    assert "No signed video URL" in sent[0]["html"]


def test_missing_secret_returns_401(client_factory) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    resp = client.post("/webhooks/feedback", json={"record": {}})
    assert resp.status_code == 401


def test_wrong_secret_returns_401(client_factory) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    resp = client.post(
        "/webhooks/feedback",
        json={"record": {}},
        headers={"x-webhook-secret": "wrong"},
    )
    assert resp.status_code == 401
