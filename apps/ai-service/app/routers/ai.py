"""API routes exposing AI powered endpoints."""

from __future__ import annotations

from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from ..config import get_settings
from ..db import get_db_session
from ..schemas.ai import (
    InsightsResponse,
    InsightPayload,
    PredictionPayload,
    PredictionsResponse,
    RecommendationPayload,
    RecommendationsResponse,
    TrainRequest,
    TrainResponse,
)
from ..services.insight_service import InsightService
from ..services.prediction_service import PredictionService
from ..services.recommendation_service import RecommendationService
from ..services.training_service import TrainingPipeline

router = APIRouter(tags=["ai"])


@router.get("/predictions", response_model=PredictionsResponse)
async def get_predictions(session: AsyncSession = Depends(get_db_session)) -> PredictionsResponse:
    settings = get_settings()
    service = PredictionService(session, settings)
    rows = await service.latest_predictions(limit=settings.max_recommendations)

    items: List[PredictionPayload] = [
        PredictionPayload(
            symbol=row.symbol,
            generated_for=row.generated_for,
            predicted_return=row.predicted_return,
            confidence=row.confidence,
            metadata=row.metadata or {},
        )
        for row in rows
    ]

    return PredictionsResponse(items=items)


@router.get("/recommendations", response_model=RecommendationsResponse)
async def get_recommendations(session: AsyncSession = Depends(get_db_session)) -> RecommendationsResponse:
    settings = get_settings()
    service = RecommendationService(session, settings)
    rows = await service.latest(limit=settings.max_recommendations)

    items = [
        RecommendationPayload(
            symbol=row.symbol,
            score=row.score,
            rationale=row.rationale,
            risk_level=row.risk_level,
            created_at=row.created_at,
            metadata=row.metadata or {},
        )
        for row in rows
    ]

    return RecommendationsResponse(items=items)


@router.get("/insights", response_model=InsightsResponse)
async def get_insights(session: AsyncSession = Depends(get_db_session)) -> InsightsResponse:
    service = InsightService(session, get_settings())
    rows = await service.list()

    items = [
        InsightPayload(
            symbol=row.symbol,
            title=row.title,
            summary=row.summary,
            created_at=row.created_at,
            metadata=row.metadata or {},
        )
        for row in rows
    ]

    return InsightsResponse(items=items)


@router.post("/train", response_model=TrainResponse)
async def trigger_training(
    payload: TrainRequest,
    session: AsyncSession = Depends(get_db_session),
) -> TrainResponse:
    settings = get_settings()
    pipeline = TrainingPipeline(session, settings)
    result = await pipeline.run(
        symbols=payload.symbols,
        lookback_days=payload.lookback_days,
    )

    lookback_used = payload.lookback_days or settings.historical_fetch_window_days

    return TrainResponse(
        status="ok",
        trained_symbols=result["symbols_trained"],
        lookback_days=lookback_used,
    )
