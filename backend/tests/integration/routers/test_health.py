from __future__ import annotations


def test_healthz(client_factory) -> None:  # type: ignore[no-untyped-def]
    client = client_factory()
    resp = client.get("/healthz")
    assert resp.status_code == 200
    assert resp.json() == {"ok": True}
