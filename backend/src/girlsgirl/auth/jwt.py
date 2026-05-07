from __future__ import annotations

from dataclasses import dataclass
from typing import Any
from uuid import UUID

import jwt


@dataclass(frozen=True)
class AuthenticatedUser:
    sub: UUID
    email: str | None


def decode_supabase_jwt(*, token: str, jwt_secret: str) -> AuthenticatedUser:
    payload: dict[str, Any] = jwt.decode(
        token,
        jwt_secret,
        algorithms=["HS256"],
        audience="authenticated",
        options={"require": ["sub", "aud"]},
        leeway=30,
    )
    return AuthenticatedUser(sub=UUID(payload["sub"]), email=payload.get("email"))


__all__ = ["AuthenticatedUser", "decode_supabase_jwt"]

