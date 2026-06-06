"""Regression tests for the FastAPI dependency factories.

Pydantic v2 ``BaseSettings`` instances are not hashable, so any dependency
factory that tried to ``@lru_cache`` on a ``Settings`` argument would crash
with ``TypeError: unhashable type: 'Settings'`` at request time. Every admin
route depends on the gateway, signer, and (transitively) the mailer, so a
broken factory turns the whole admin UI into a 500. These tests construct the
real factories with the real settings and assert they return the expected
implementations without raising.
"""

from __future__ import annotations

from girlsgirl.infra.mailer import ResendMailer
from girlsgirl.infra.signer import SupabaseSigner
from girlsgirl.infra.supabase_gateway import SupabaseGateway
from girlsgirl.web.deps import gateway, mailer, signer


def test_gateway_factory_returns_supabase_gateway() -> None:
    g1 = gateway()
    g2 = gateway()
    assert isinstance(g1, SupabaseGateway)
    assert g1 is g2, "gateway() should be cached as a process-wide singleton"


def test_signer_factory_returns_supabase_signer() -> None:
    s1 = signer()
    s2 = signer()
    assert isinstance(s1, SupabaseSigner)
    assert s1 is s2


def test_mailer_factory_returns_cached_singleton() -> None:
    # Specific type depends on which env vars are set; the important invariant
    # is that the factory returns the same instance on every call (lru_cache).
    m1 = mailer()
    m2 = mailer()
    assert m1 is m2
