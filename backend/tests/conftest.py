from __future__ import annotations

import os

# Settings is constructed at import time on first dependency call; ensure the
# required env exists before anything imports `girlsgirl.settings`.
os.environ.setdefault("SUPABASE_URL", "https://example.supabase.co")
os.environ.setdefault("SUPABASE_ANON_KEY", "anon-test")
os.environ.setdefault("SUPABASE_SERVICE_ROLE_KEY", "service-test")
os.environ.setdefault("SUPABASE_JWT_SECRET", "test-jwt-secret-please-do-not-reuse-32+bytes")
os.environ.setdefault("WEBHOOK_SECRET", "test-webhook-secret")
os.environ.setdefault("ADMIN_EMAIL", "hello@girlsgirlhq.com")
os.environ.setdefault("EMAIL_FROM", "noreply@example.com")
os.environ.setdefault("RESEND_API_KEY", "")  # mailer is a no-op when key is empty

from uuid import UUID  # noqa: E402

import pytest  # noqa: E402
from _fakes import FakeGateway, FakeMailer, FakeSigner  # noqa: E402


@pytest.fixture
def fake_gateway() -> FakeGateway:
    return FakeGateway()


@pytest.fixture
def fake_signer() -> FakeSigner:
    return FakeSigner()


@pytest.fixture
def fake_mailer() -> FakeMailer:
    return FakeMailer()


@pytest.fixture
def admin_id() -> UUID:
    return UUID("00000000-0000-0000-0000-0000000000aa")
