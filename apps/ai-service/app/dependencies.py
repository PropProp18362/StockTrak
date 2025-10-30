"""Common dependency injection helpers for the FastAPI application."""

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from .config import Settings, get_settings
from .db import get_db_session
from .services.prediction_service import PredictionService
from .services.recommendation_service import RecommendationService
from .services.training_service import TrainingPipeline


async def get_settings_dependency() -> Settings:
    return get_settings()


async def get_prediction_service(
    session: AsyncSession = Depends(get_db_session),
    settings: Settings = Depends(get_settings_dependency),
) -> PredictionService:
    return PredictionService(session, settings)


async def get_recommendation_service(
    session: AsyncSession = Depends(get_db_session),
    settings: Settings = Depends(get_settings_dependency),
) -> RecommendationService:
    return RecommendationService(session, settings)


async def get_training_pipeline(
    session: AsyncSession = Depends(get_db_session),
    settings: Settings = Depends(get_settings_dependency),
) -> TrainingPipeline:
    return TrainingPipeline(session, settings)
