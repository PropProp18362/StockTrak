"""Database models for AI generated artifacts."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Float, JSON, String, Text

from ..db import Base


def _id_factory() -> str:
    return str(uuid.uuid4())


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class AiPrediction(Base):
    __tablename__ = "ai_predictions"

    id = Column(String(36), primary_key=True, default=_id_factory)
    symbol = Column(String(32), nullable=False, index=True)
    generated_for = Column(DateTime(timezone=True), nullable=False, default=_utcnow)
    predicted_return = Column(Float, nullable=False)
    confidence = Column(Float, nullable=False)
    metadata = Column(JSON, nullable=False, default=dict)


class AiInsight(Base):
    __tablename__ = "ai_insights"

    id = Column(String(36), primary_key=True, default=_id_factory)
    symbol = Column(String(32), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    summary = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, default=_utcnow)
    metadata = Column(JSON, nullable=False, default=dict)


class AiRecommendation(Base):
    __tablename__ = "ai_recommendations"

    id = Column(String(36), primary_key=True, default=_id_factory)
    symbol = Column(String(32), nullable=False, index=True)
    score = Column(Float, nullable=False)
    rationale = Column(Text, nullable=False)
    risk_level = Column(String(16), nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, default=_utcnow)
    metadata = Column(JSON, nullable=False, default=dict)
