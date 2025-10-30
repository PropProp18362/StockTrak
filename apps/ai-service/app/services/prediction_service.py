"""Service layer responsible for price movement predictions."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import List, Optional

import pandas as pd
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..config import Settings
from ..models.ai import AiPrediction
from ..pipelines.features import FeatureConfig, FeatureOutput, prepare_price_features
from ..pipelines.prediction import PriceMovementModel, forecast_returns, train_price_movement_model


class PredictionService:
    def __init__(self, session: AsyncSession, settings: Settings):
        self._session = session
        self._settings = settings
        self._model: Optional[PriceMovementModel] = None
        self._features: Optional[FeatureOutput] = None

    async def train(self, price_history: pd.DataFrame) -> pd.DataFrame:
        feature_output = prepare_price_features(price_history, FeatureConfig())
        model = train_price_movement_model(feature_output)
        predictions = forecast_returns(model, feature_output)

        await self._persist_predictions(predictions)

        self._model = model
        self._features = feature_output

        return predictions

    @property
    def feature_output(self) -> Optional[FeatureOutput]:
        return self._features

    async def latest_predictions(self, limit: int = 50) -> List[AiPrediction]:
        stmt = select(AiPrediction).order_by(AiPrediction.generated_for.desc()).limit(limit)
        result = await self._session.execute(stmt)
        return list(result.scalars())

    async def _persist_predictions(self, predictions: pd.DataFrame) -> None:
        if predictions.empty:
            return

        objects: list[AiPrediction] = []
        for row in predictions.to_dict(orient="records"):
            timestamp = row.get("timestamp")
            if isinstance(timestamp, pd.Timestamp):
                timestamp = timestamp.to_pydatetime()
            if timestamp is None:
                timestamp = datetime.now(timezone.utc)

            objects.append(
                AiPrediction(
                    symbol=row["symbol"],
                    generated_for=timestamp,
                    predicted_return=float(row["predicted_return"]),
                    confidence=float(row["confidence"]),
                    metadata={"source": "model", "version": "v1"},
                )
            )

        self._session.add_all(objects)
        await self._session.commit()
