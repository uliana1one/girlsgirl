from __future__ import annotations

from fastapi import Header, HTTPException

from girlsgirl.shared.crypto import constant_time_eq


def verify_webhook_secret(*, x_webhook_secret: str | None, expected: str) -> None:
    if not x_webhook_secret or not constant_time_eq(x_webhook_secret, expected):
        raise HTTPException(status_code=401, detail="invalid webhook secret")


__all__ = ["verify_webhook_secret"]

