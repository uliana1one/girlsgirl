from __future__ import annotations

from collections.abc import Iterator
from uuid import UUID

import pytest
from _fakes import FakeGateway, FakeMailer, FakeSigner
from fastapi import FastAPI
from fastapi.testclient import TestClient

from girlsgirl.auth.jwt import AuthenticatedUser
from girlsgirl.web import deps
from girlsgirl.web.error_handlers import register_domain_error_handlers
from girlsgirl.web.routers import admin as admin_router
from girlsgirl.web.routers import health as health_router
from girlsgirl.web.routers import webhooks as webhooks_router

ADMIN_SUB = UUID("00000000-0000-0000-0000-0000000000aa")


def _build_app() -> FastAPI:
    app = FastAPI()
    register_domain_error_handlers(app)
    app.include_router(health_router.router)
    app.include_router(webhooks_router.router, prefix="/webhooks")
    app.include_router(admin_router.router, prefix="/admin")
    return app


@pytest.fixture
def fakes() -> dict:
    return {
        "gateway": FakeGateway(),
        "signer": FakeSigner(),
        "mailer": FakeMailer(),
    }


@pytest.fixture
def client_factory(fakes: dict) -> Iterator:
    app = _build_app()

    app.dependency_overrides[deps.gateway] = lambda: fakes["gateway"]
    app.dependency_overrides[deps.signer] = lambda: fakes["signer"]
    app.dependency_overrides[deps.mailer] = lambda: fakes["mailer"]
    app.dependency_overrides[deps.current_admin] = lambda: AuthenticatedUser(
        sub=ADMIN_SUB, email="admin@example.com"
    )

    def make(*, admin: bool = True) -> TestClient:
        if not admin:
            # Force admin dependency to raise 401.
            from fastapi import HTTPException

            def _no_admin() -> AuthenticatedUser:
                raise HTTPException(status_code=401, detail="missing auth token")

            app.dependency_overrides[deps.current_admin] = _no_admin
        return TestClient(app, raise_server_exceptions=False)

    yield make
    app.dependency_overrides.clear()
