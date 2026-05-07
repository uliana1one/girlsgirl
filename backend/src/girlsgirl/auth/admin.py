from __future__ import annotations

import logging
from uuid import UUID

import jwt as _jwt
from fastapi import HTTPException, Request

from girlsgirl.auth.jwt import AuthenticatedUser, decode_supabase_jwt
from girlsgirl.infra.protocols import SupabaseGatewayProtocol

_logger = logging.getLogger(__name__)


def _extract_token(request: Request) -> str | None:
    authz = request.headers.get("authorization")
    if authz and authz.lower().startswith("bearer "):
        return authz.split(" ", 1)[1].strip()
    # Supabase SSR cookies can vary; accept any cookie key containing "access-token"
    for k, v in request.cookies.items():
        if "access-token" in k and v:
            return v
    return None


def current_admin(
    *, request: Request, jwt_secret: str, supabase_url: str, gateway: SupabaseGatewayProtocol
) -> AuthenticatedUser:
    token = _extract_token(request)
    if not token:
        raise HTTPException(status_code=401, detail="missing auth token")

    try:
        user = decode_supabase_jwt(
            token=token, jwt_secret=jwt_secret, supabase_url=supabase_url
        )
    except _jwt.ExpiredSignatureError as exc:
        raise HTTPException(status_code=401, detail="token expired") from exc
    except _jwt.InvalidTokenError as exc:
        raise HTTPException(status_code=401, detail="invalid auth token") from exc
    except (ValueError, KeyError) as exc:
        # malformed payload (missing sub, non-UUID sub, etc.)
        raise HTTPException(status_code=401, detail="invalid auth token") from exc

    try:
        profile = gateway.get_profile(UUID(str(user.sub)))
    except Exception as exc:
        # Most common cause: SUPABASE_SERVICE_ROLE_KEY is missing or wrong, so
        # PostgREST rejects the gateway call with 401 "Invalid API key". Surface
        # that as a 503 with an actionable hint instead of a generic 500, but
        # do not leak the underlying message to the client.
        _logger.exception("admin gateway lookup failed for sub=%s", user.sub)
        raise HTTPException(
            status_code=503,
            detail=(
                "admin backend cannot reach Supabase. Check that "
                "SUPABASE_SERVICE_ROLE_KEY is a valid secret/service-role key "
                "for this project."
            ),
        ) from exc

    if not profile or not profile.is_admin:
        raise HTTPException(status_code=403, detail="forbidden")
    return user


__all__ = ["current_admin"]
