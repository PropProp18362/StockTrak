"""Entry point for the AI FastAPI microservice."""

from __future__ import annotations

import logging

from fastapi import FastAPI

from .config import get_settings
from .db import init_db
from .routers import ai, health
from .tasks.retraining import launch_background_retraining, stop_background_retraining

LOGGER = logging.getLogger(__name__)


def create_app() -> FastAPI:
    settings = get_settings()

    app = FastAPI(title=settings.app_name, version="0.1.0")

    app.include_router(health.router)
    app.include_router(ai.router)

    @app.on_event("startup")
    async def _startup() -> None:  # pragma: no cover - FastAPI lifecycle hook
        await init_db(settings)
        if settings.enable_background_tasks:
            launch_background_retraining(app)
        LOGGER.info("Application started with environment=%s", settings.environment)

    @app.on_event("shutdown")
    async def _shutdown() -> None:  # pragma: no cover - FastAPI lifecycle hook
        await stop_background_retraining(app)
        LOGGER.info("Application shutdown completed.")

    return app


app = create_app()
