"""Generate qualitative insights from model outputs."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import List

import pandas as pd
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..config import Settings
from ..models.ai import AiInsight


class InsightService:
    def __init__(self, session: AsyncSession, settings: Settings):
        self._session = session
        self._settings = settings

    async def produce_from_predictions(self, predictions: pd.DataFrame) -> None:
        if predictions.empty:
            return

        insights: list[AiInsight] = []

        grouped = predictions.groupby("symbol")
        for symbol, group in grouped:
            avg_return = group["predicted_return"].mean()
            confidence = group["confidence"].mean()
            direction = "upside" if avg_return > 0 else "downside"

            title = f"{symbol} shows {direction} potential"
            summary = (
                f"Model projects {direction} movement with expected return {avg_return:.2%} "
                f"and confidence {confidence:.0%}."
            )

            insights.append(
                AiInsight(
                    symbol=symbol,
                    title=title,
                    summary=summary,
                    created_at=datetime.now(timezone.utc),
                    metadata={
                        "avg_predicted_return": float(avg_return),
                        "avg_confidence": float(confidence),
                        "generated_by": "prediction_pipeline",
                    },
                )
            )

        self._session.add_all(insights)
        await self._session.commit()

    async def list(self, limit: int = 50) -> List[AiInsight]:
        stmt = select(AiInsight).order_by(AiInsight.created_at.desc()).limit(limit)
        result = await self._session.execute(stmt)
        return list(result.scalars())
