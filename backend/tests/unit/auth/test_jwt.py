from __future__ import annotations

from uuid import UUID

import jwt
import pytest
from _fakes import JWT_SECRET, make_jwt

from girlsgirl.auth.jwt import decode_supabase_jwt

SUB = UUID("00000000-0000-0000-0000-0000000000aa")


def test_decodes_valid_token() -> None:
    token = make_jwt(sub=SUB)
    user = decode_supabase_jwt(token=token, jwt_secret=JWT_SECRET)
    assert user.sub == SUB
    assert user.email == "user@example.com"


def test_token_without_email_is_accepted() -> None:
    token = make_jwt(sub=SUB, email=None)
    user = decode_supabase_jwt(token=token, jwt_secret=JWT_SECRET)
    assert user.email is None


def test_wrong_secret_is_rejected() -> None:
    other = "another-test-secret-which-is-also-32-bytes"
    token = make_jwt(sub=SUB, secret=other)
    with pytest.raises(jwt.PyJWTError):
        decode_supabase_jwt(token=token, jwt_secret=JWT_SECRET)


def test_wrong_audience_is_rejected() -> None:
    token = make_jwt(sub=SUB, audience="some-other-audience")
    with pytest.raises(jwt.PyJWTError):
        decode_supabase_jwt(token=token, jwt_secret=JWT_SECRET)


def test_expired_token_is_rejected() -> None:
    token = make_jwt(sub=SUB, expires_in_seconds=-3600)
    with pytest.raises(jwt.ExpiredSignatureError):
        decode_supabase_jwt(token=token, jwt_secret=JWT_SECRET)
