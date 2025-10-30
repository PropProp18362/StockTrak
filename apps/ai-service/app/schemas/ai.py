"""Pydantic schemas exposed by the AI service."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class PredictionPayload(BaseModel):
    symbol: str
    generated_for: datetime
    predicted_return: float = Field(description="Expected percentage return over the forecast horizon")
    confidence: float = Field(ge=0.0, le=1.0)
    metadata: Dict[str, Any] = Field(default_factory=dict)


class RecommendationPayload(BaseModel):
    symbol: str
    score: float = Field(description="Composite score combining alpha, momentum, and diversification")
    rationale: str
    risk_level: str
    metadata: Dict[str, Any] = Field(default_factory=dict)
    created_at: datetime


class InsightPayload(BaseModel):
    symbol: str
    title: str
    summary: str
    created_at: datetime
    metadata: Dict[str, Any] = Field(default_factory=dict)


class PredictionsResponse(BaseModel):
    items: List[PredictionPayload]


class RecommendationsResponse(BaseModel):
    items: List[RecommendationPayload]


class InsightsResponse(BaseModel):
    items: List[InsightPayload]


class TrainRequest(BaseModel):
    symbols: Optional[List[str]] = None
    lookback_days: Optional[int] = None


class TrainResponse(BaseModel):
    status: str
    trained_symbols: List[str]
    lookback_days: int


class HealthResponse(BaseModel):
    status: str = "ok"
    service: str = "ai-service"
