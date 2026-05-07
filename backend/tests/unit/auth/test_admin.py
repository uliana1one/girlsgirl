from __future__ import annotations

from uuid import UUID

import pytest
from _fakes import JWT_SECRET, FakeGateway, make_jwt
from fastapi import HTTPException, Request

from girlsgirl.auth.admin import current_admin
from girlsgirl.domain.models import Profile

ADMIN_SUB = UUID("00000000-0000-0000-0000-0000000000aa")
USER_SUB = UUID("00000000-0000-0000-0000-0000000000bb")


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
        current_admin(request=req, jwt_secret=JWT_SECRET, gateway=gw)
    assert exc.value.status_code == 401


def test_non_admin_user_is_forbidden() -> None:
    gw = FakeGateway()
    gw.profiles[USER_SUB] = Profile(id=USER_SUB, is_admin=False)
    token = make_jwt(sub=USER_SUB)
    req = _make_request(headers={"authorization": f"Bearer {token}"})
    with pytest.raises(HTTPException) as exc:
        current_admin(request=req, jwt_secret=JWT_SECRET, gateway=gw)
    assert exc.value.status_code == 403


def test_admin_user_passes_via_bearer_header() -> None:
    gw = FakeGateway()
    gw.profiles[ADMIN_SUB] = Profile(id=ADMIN_SUB, is_admin=True)
    token = make_jwt(sub=ADMIN_SUB)
    req = _make_request(headers={"authorization": f"Bearer {token}"})
    user = current_admin(request=req, jwt_secret=JWT_SECRET, gateway=gw)
    assert user.sub == ADMIN_SUB


def test_admin_user_passes_via_supabase_cookie() -> None:
    gw = FakeGateway()
    gw.profiles[ADMIN_SUB] = Profile(id=ADMIN_SUB, is_admin=True)
    token = make_jwt(sub=ADMIN_SUB)
    req = _make_request(cookies={"sb-localhost-access-token": token})
    user = current_admin(request=req, jwt_secret=JWT_SECRET, gateway=gw)
    assert user.sub == ADMIN_SUB


def test_unknown_profile_is_forbidden() -> None:
    gw = FakeGateway()
    token = make_jwt(sub=USER_SUB)
    req = _make_request(headers={"authorization": f"Bearer {token}"})
    with pytest.raises(HTTPException) as exc:
        current_admin(request=req, jwt_secret=JWT_SECRET, gateway=gw)
    assert exc.value.status_code == 403
