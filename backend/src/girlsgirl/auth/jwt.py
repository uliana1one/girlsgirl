from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache
from typing import Any
from uuid import UUID

import jwt
from jwt.jwks_client import PyJWKClient


@dataclass(frozen=True)
class AuthenticatedUser:
    sub: UUID
    email: str | None


@lru_cache(maxsize=8)
def _jwks_client(jwks_url: str) -> PyJWKClient:
    # cache_keys keeps JWKS responses bounded in memory across requests.
    return PyJWKClient(jwks_url, cache_keys=True)


def decode_supabase_jwt(
    *,
    token: str,
    jwt_secret: str,
    supabase_url: str | None = None,
) -> AuthenticatedUser:
    """Verify a Supabase user JWT (access token).

    Modern Supabase projects sign access tokens with **ES256** (asymmetric keys)
    exposed via JWKS at ``{SUPABASE_URL}/auth/v1/.well-known/jwks.json``.
    Older projects use **HS256** with the shared JWT secret — we still support
    that path for tests and legacy deployments.

    The string labeled "JWT Secret" in the dashboard may be a **key id** for
    JWKS rather than an HS256 symmetric secret; ES256 verification ignores
    ``jwt_secret`` and uses JWKS instead.
    """
    header = jwt.get_unverified_header(token)
    alg = (header.get("alg") or "HS256").upper()

    decode_kw: dict[str, Any] = {
        "audience": "authenticated",
        "options": {"require": ["sub", "aud"]},
        "leeway": 30,
    }

    if alg == "HS256":
        payload = jwt.decode(token, jwt_secret, algorithms=["HS256"], **decode_kw)
    elif alg in ("ES256", "RS256"):
        if not supabase_url:
            raise jwt.InvalidTokenError(
                "Supabase asymmetric JWT requires supabase_url for JWKS verification"
            )
        base = supabase_url.rstrip("/")
        jwks_url = f"{base}/auth/v1/.well-known/jwks.json"
        signing_key = _jwks_client(jwks_url).get_signing_key_from_jwt(token)
        payload = jwt.decode(token, signing_key.key, algorithms=[alg], **decode_kw)
    else:
        raise jwt.InvalidTokenError(f"Unsupported JWT alg: {alg}")

    return AuthenticatedUser(sub=UUID(str(payload["sub"])), email=payload.get("email"))


__all__ = ["AuthenticatedUser", "decode_supabase_jwt"]
