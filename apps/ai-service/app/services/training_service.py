"""Co-ordinate execution of the AI training pipelines."""

from __future__ import annotations

from typing import Optional, Sequence

import pandas as pd

from ..config import Settings
from .data_fetcher import fetch_prices
from .insight_service import InsightService
from .prediction_service import PredictionService
from .recommendation_service import RecommendationService, UserPreferences


class TrainingPipeline:
    def __init__(self, session, settings: Settings):
        self._session = session
        self._settings = settings
        self._prediction_service = PredictionService(session, settings)
        self._recommendation_service = RecommendationService(session, settings)
        self._insight_service = InsightService(session, settings)

    async def run(
        self,
        symbols: Optional[Sequence[str]] = None,
        lookback_days: Optional[int] = None,
        preferences: Optional[UserPreferences] = None,
    ) -> dict[str, object]:
        price_history = await fetch_prices(self._session, self._settings, symbols, lookback_days)
        if price_history.empty:
            raise ValueError("Price history retrieval returned no rows.")

        predictions = await self._prediction_service.train(price_history)
        features = self._prediction_service.feature_output

        recommendations_df = pd.DataFrame()
        if features is not None:
            recommendations_df = await self._recommendation_service.generate(features, preferences=preferences)

        await self._insight_service.produce_from_predictions(predictions)

        return {
            "symbols_trained": sorted({row["symbol"] for row in predictions.to_dict(orient="records")}),
            "prediction_rows": len(predictions),
            "recommendation_rows": int(len(recommendations_df)) if recommendations_df is not None else 0,
        }
