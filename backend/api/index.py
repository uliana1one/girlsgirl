from __future__ import annotations

from fastapi import FastAPI

from girlsgirl.web.error_handlers import register_domain_error_handlers
from girlsgirl.web.routers import admin, health, webhooks


def create_app() -> FastAPI:
    app = FastAPI(title="girlsgirl-backend", docs_url=None, redoc_url=None)
    register_domain_error_handlers(app)
    app.include_router(health.router)
    app.include_router(webhooks.router, prefix="/webhooks", tags=["webhooks"])
    app.include_router(admin.router, prefix="/admin", tags=["admin"])
    return app


app = create_app()
