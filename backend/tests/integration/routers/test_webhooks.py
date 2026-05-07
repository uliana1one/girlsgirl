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


def test_match_webhook_returns_ok(client_factory) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    resp = client.post("/webhooks/match", json={"record": {}}, headers=SECRET_HEADER)
    assert resp.status_code == 200
    assert resp.json() == {"ok": True}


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
