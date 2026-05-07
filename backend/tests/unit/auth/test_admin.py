from __future__ import annotations

from uuid import UUID

import pytest
from _fakes import JWT_SECRET, FakeGateway, make_jwt
from fastapi import HTTPException, Request

from girlsgirl.auth.admin import current_admin
from girlsgirl.domain.models import Profile

ADMIN_SUB = UUID("00000000-0000-0000-0000-0000000000aa")
USER_SUB = UUID("00000000-0000-0000-0000-0000000000bb")
_SUPABASE_URL = "https://example.supabase.co"


def _make_request(
    headers: dict[str, str] | None = None, cookies: dict[str, str] | None = None
) -> Request:
    raw_headers: list[tuple[bytes, bytes]] = []
    for k, v in (headers or {}).items():
        raw_headers.append((k.lower().encode(), v.encode()))
    if cookies:
        cookie_value = "; ".join(f"{k}={v}" for k, v in cookies.items())
        raw_headers.append((b"cookie", cookie_value.encode()))
    scope = {"type": "http", "headers": raw_headers}
    return Request(scope)


def test_missing_token_raises_401() -> None:
    gw = FakeGateway()
    req = _make_request()
    with pytest.raises(HTTPException) as exc:
        current_admin(
            request=req, jwt_secret=JWT_SECRET, supabase_url=_SUPABASE_URL, gateway=gw
        )
    assert exc.value.status_code == 401


def test_non_admin_user_is_forbidden() -> None:
    gw = FakeGateway()
    gw.profiles[USER_SUB] = Profile(id=USER_SUB, is_admin=False)
    token = make_jwt(sub=USER_SUB)
    req = _make_request(headers={"authorization": f"Bearer {token}"})
    with pytest.raises(HTTPException) as exc:
        current_admin(
            request=req, jwt_secret=JWT_SECRET, supabase_url=_SUPABASE_URL, gateway=gw
        )
    assert exc.value.status_code == 403


def test_admin_user_passes_via_bearer_header() -> None:
    gw = FakeGateway()
    gw.profiles[ADMIN_SUB] = Profile(id=ADMIN_SUB, is_admin=True)
    token = make_jwt(sub=ADMIN_SUB)
    req = _make_request(headers={"authorization": f"Bearer {token}"})
    user = current_admin(
        request=req, jwt_secret=JWT_SECRET, supabase_url=_SUPABASE_URL, gateway=gw
    )
    assert user.sub == ADMIN_SUB


def test_admin_user_passes_via_supabase_cookie() -> None:
    gw = FakeGateway()
    gw.profiles[ADMIN_SUB] = Profile(id=ADMIN_SUB, is_admin=True)
    token = make_jwt(sub=ADMIN_SUB)
    req = _make_request(cookies={"sb-localhost-access-token": token})
    user = current_admin(
        request=req, jwt_secret=JWT_SECRET, supabase_url=_SUPABASE_URL, gateway=gw
    )
    assert user.sub == ADMIN_SUB


def test_unknown_profile_is_forbidden() -> None:
    gw = FakeGateway()
    token = make_jwt(sub=USER_SUB)
    req = _make_request(headers={"authorization": f"Bearer {token}"})
    with pytest.raises(HTTPException) as exc:
        current_admin(
            request=req, jwt_secret=JWT_SECRET, supabase_url=_SUPABASE_URL, gateway=gw
        )
    assert exc.value.status_code == 403


def test_garbage_token_returns_401_not_500() -> None:
    gw = FakeGateway()
    req = _make_request(headers={"authorization": "Bearer not-a-jwt"})
    with pytest.raises(HTTPException) as exc:
        current_admin(
            request=req, jwt_secret=JWT_SECRET, supabase_url=_SUPABASE_URL, gateway=gw
        )
    assert exc.value.status_code == 401


def test_expired_token_returns_401() -> None:
    gw = FakeGateway()
    expired = make_jwt(sub=ADMIN_SUB, exp_offset_seconds=-3600)
    req = _make_request(headers={"authorization": f"Bearer {expired}"})
    with pytest.raises(HTTPException) as exc:
        current_admin(
            request=req, jwt_secret=JWT_SECRET, supabase_url=_SUPABASE_URL, gateway=gw
        )
    assert exc.value.status_code == 401
    assert "expired" in str(exc.value.detail).lower()


def test_token_with_wrong_audience_returns_401() -> None:
    gw = FakeGateway()
    bad = make_jwt(sub=ADMIN_SUB, audience="anon")
    req = _make_request(headers={"authorization": f"Bearer {bad}"})
    with pytest.raises(HTTPException) as exc:
        current_admin(
            request=req, jwt_secret=JWT_SECRET, supabase_url=_SUPABASE_URL, gateway=gw
        )
    assert exc.value.status_code == 401


def test_gateway_failure_surfaces_as_503() -> None:
    """If Supabase rejects our service-role key the dependency must convert the
    PostgREST APIError into a 503 with an actionable hint, not let it bubble
    up as a generic 500."""

    class BrokenGateway(FakeGateway):
        def get_profile(self, profile_id):  # type: ignore[override]
            raise RuntimeError("Invalid API key")

    gw = BrokenGateway()
    token = make_jwt(sub=ADMIN_SUB)
    req = _make_request(headers={"authorization": f"Bearer {token}"})
    with pytest.raises(HTTPException) as exc:
        current_admin(
            request=req, jwt_secret=JWT_SECRET, supabase_url=_SUPABASE_URL, gateway=gw
        )
    assert exc.value.status_code == 503
    assert "service-role" in str(exc.value.detail).lower()
