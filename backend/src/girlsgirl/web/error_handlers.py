"""Map domain exceptions to HTTP responses for FastAPI apps."""

from __future__ import annotations

from fastapi import FastAPI
from fastapi.responses import JSONResponse
from starlette.requests import Request

from girlsgirl.domain.errors import Forbidden, InvalidTransition, NotFound


def register_domain_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(NotFound)
    async def _not_found(_request: Request, exc: NotFound) -> JSONResponse:
        return JSONResponse(status_code=404, content={"detail": str(exc)})

    @app.exception_handler(Forbidden)
    async def _forbidden(_request: Request, exc: Forbidden) -> JSONResponse:
        return JSONResponse(status_code=403, content={"detail": str(exc)})

    @app.exception_handler(InvalidTransition)
    async def _invalid_transition(_request: Request, exc: InvalidTransition) -> JSONResponse:
        return JSONResponse(status_code=400, content={"detail": str(exc)})


__all__ = ["register_domain_error_handlers"]
