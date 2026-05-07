from __future__ import annotations


def test_healthz(client_factory) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    resp = client.get("/healthz")
    assert resp.status_code == 200
    assert resp.json() == {"ok": True}


def test_mail_status(client_factory) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    resp = client.get("/mail-status")
    assert resp.status_code == 200
    body = resp.json()
    assert body["transport"] == "none"
    assert body["can_send"] is False
    assert body["admin_email_configured"] is True
