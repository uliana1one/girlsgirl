from __future__ import annotations

VALID_TRANSPORTS = {"none", "gmail", "resend"}


def test_healthz(client_factory) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    resp = client.get("/healthz")
    assert resp.status_code == 200
    body = resp.json()
    assert body["ok"] is True
    assert body.get("version") == 2
    assert body["mail"]["transport"] in VALID_TRANSPORTS
    assert isinstance(body["mail"]["can_send"], bool)


def test_mail_status(client_factory) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    resp = client.get("/mail-status")
    assert resp.status_code == 200
    body = resp.json()
    assert body["transport"] in VALID_TRANSPORTS
    assert isinstance(body["can_send"], bool)
    assert body["admin_email_configured"] is True


def test_healthz_and_mail_status_under_api_prefix(client_factory) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    hz = client.get("/api/healthz")
    assert hz.status_code == 200
    assert hz.json().get("version") == 2
    assert hz.json()["ok"] is True
    ms = client.get("/api/mail-status")
    assert ms.status_code == 200
    assert ms.json()["transport"] in VALID_TRANSPORTS
