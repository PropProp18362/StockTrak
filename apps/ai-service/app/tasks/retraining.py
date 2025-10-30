"""Background jobs responsible for retraining AI models."""

from __future__ import annotations

import asyncio
import logging
from contextlib import suppress

from fastapi import FastAPI

from ..config import get_settings
from ..db import get_session_factory
from ..services.training_service import TrainingPipeline

LOGGER = logging.getLogger(__name__)


async def run_retraining_loop(app: FastAPI) -> None:
    settings = get_settings()
    session_factory = get_session_factory(settings)
    interval = max(1, settings.retrain_interval_minutes) * 60

    while True:
        async with session_factory() as session:
            pipeline = TrainingPipeline(session, settings)
            try:
                await pipeline.run()
                LOGGER.info("Retraining cycle completed successfully.")
            except Exception as exc:  # pragma: no cover - defensive logging
                LOGGER.exception("Retraining cycle failed: %s", exc)

        await asyncio.sleep(interval)


def launch_background_retraining(app: FastAPI) -> asyncio.Task[None]:
    loop = asyncio.get_running_loop()
    task = loop.create_task(run_retraining_loop(app))
    app.state.retraining_task = task
    return task


async def stop_background_retraining(app: FastAPI) -> None:
    task = getattr(app.state, "retraining_task", None)
    if not task:
        return

    task.cancel()
    with suppress(asyncio.CancelledError):
        await task


async def run_once() -> None:
    settings = get_settings()
    session_factory = get_session_factory(settings)
    async with session_factory() as session:
        pipeline = TrainingPipeline(session, settings)
        await pipeline.run()


def main() -> None:
    asyncio.run(run_once())


if __name__ == "__main__":  # pragma: no cover - manual execution path
    main()
