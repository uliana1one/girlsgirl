from __future__ import annotations

import pytest
from fastapi import HTTPException

from girlsgirl.auth.webhook import verify_webhook_secret


def test_correct_secret_passes() -> None:
    verify_webhook_secret(x_webhook_secret="abc", expected="abc")  # no exception


def test_missing_secret_raises_401() -> None:
    with pytest.raises(HTTPException) as exc:
        verify_webhook_secret(x_webhook_secret=None, expected="abc")
    assert exc.value.status_code == 401


def test_wrong_secret_raises_401() -> None:
    with pytest.raises(HTTPException) as exc:
        verify_webhook_secret(x_webhook_secret="nope", expected="abc")
    assert exc.value.status_code == 401


def test_secrets_trimmed_so_env_whitespace_does_not_break() -> None:
    verify_webhook_secret(x_webhook_secret="  abc  ", expected="abc")
    verify_webhook_secret(x_webhook_secret="abc", expected="  abc  ")
