from __future__ import annotations

from uuid import UUID

from fastapi import HTTPException, Request

from girlsgirl.auth.jwt import AuthenticatedUser, decode_supabase_jwt
from girlsgirl.infra.protocols import SupabaseGatewayProtocol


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
    *, request: Request, jwt_secret: str, gateway: SupabaseGatewayProtocol
) -> AuthenticatedUser:
    token = _extract_token(request)
    if not token:
        raise HTTPException(status_code=401, detail="missing auth token")

    user = decode_supabase_jwt(token=token, jwt_secret=jwt_secret)
    profile = gateway.get_profile(UUID(str(user.sub)))
    if not profile or not profile.is_admin:
        raise HTTPException(status_code=403, detail="forbidden")
    return user


__all__ = ["current_admin"]
