from __future__ import annotations

from fastapi import HTTPException

from girlsgirl.shared.crypto import constant_time_eq


def verify_webhook_secret(*, x_webhook_secret: str | None, expected: str) -> None:
    got = (x_webhook_secret or "").strip()
    exp = (expected or "").strip()
    if not got or not constant_time_eq(got, exp):
        raise HTTPException(status_code=401, detail="invalid webhook secret")


__all__ = ["verify_webhook_secret"]
