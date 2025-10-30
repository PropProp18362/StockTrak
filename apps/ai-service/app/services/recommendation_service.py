"""Service responsible for AI driven portfolio recommendations."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import List, Optional

import pandas as pd
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..config import Settings
from ..models.ai import AiRecommendation
from ..pipelines.features import FeatureOutput
from ..pipelines.recommendation import (
    RecommendationConfig,
    UserPreferences,
    generate_recommendations,
)


class RecommendationService:
    def __init__(self, session: AsyncSession, settings: Settings):
        self._session = session
        self._settings = settings

    async def generate(
        self,
        feature_output: FeatureOutput,
        config: Optional[RecommendationConfig] = None,
        preferences: Optional[UserPreferences] = None,
    ) -> pd.DataFrame:
        recommendations = generate_recommendations(feature_output, config=config, preferences=preferences)
        await self._persist(recommendations)
        return recommendations

    async def latest(self, limit: int = 20) -> List[AiRecommendation]:
        stmt = select(AiRecommendation).order_by(AiRecommendation.created_at.desc()).limit(limit)
        result = await self._session.execute(stmt)
        return list(result.scalars())

    async def _persist(self, recommendations: pd.DataFrame) -> None:
        if recommendations.empty:
            return

        objects: list[AiRecommendation] = []
        for row in recommendations.to_dict(orient="records"):
            created_at = row.get("created_at")
            if isinstance(created_at, pd.Timestamp):
                created_at = created_at.to_pydatetime()
            if created_at is None:
                created_at = datetime.now(timezone.utc)

            objects.append(
                AiRecommendation(
                    symbol=row["symbol"],
                    score=float(row["score"]),
                    rationale=row.get("rationale", ""),
                    risk_level=row.get("risk_level", "medium"),
                    created_at=created_at,
                    metadata={key: value for key, value in row.items() if key not in {"symbol", "score", "rationale", "risk_level", "created_at"}},
                )
            )

        self._session.add_all(objects)
        await self._session.commit()
